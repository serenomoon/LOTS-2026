const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const APP_DIR = path.join(__dirname, 'app');

function findJSXFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            findJSXFiles(filePath, fileList);
        } else if (filePath.endsWith('.jsx')) {
            // Ignore layouts and auth
            if (!filePath.includes('_layout.jsx') && !filePath.includes('login.jsx') && !filePath.includes('splash.jsx') && !filePath.includes('test.jsx')) {
                fileList.push(filePath);
            }
        }
    }
    return fileList;
}

const files = findJSXFiles(APP_DIR);
let success = 0;
let skipped = 0;
let errors = 0;

for (const file of files) {
    try {
        const code = fs.readFileSync(file, 'utf8');
        const ast = parser.parse(code, {
            sourceType: 'module',
            plugins: ['jsx']
        });

        let mainReturnPath = null;

        traverse(ast, {
            ExportDefaultDeclaration(path) {
                const declaration = path.node.declaration;
                if (declaration.type === 'FunctionDeclaration' || declaration.type === 'ArrowFunctionExpression') {
                    path.traverse({
                        ReturnStatement(retPath) {
                            // Find the outermost return statement in the main function
                            if (!mainReturnPath && retPath.getFunctionParent().node === declaration) {
                                mainReturnPath = retPath;
                            }
                        }
                    });
                }
            }
        });

        if (!mainReturnPath) {
            console.log(`Skipped (No main return found): ${path.relative(APP_DIR, file)}`);
            skipped++;
            continue;
        }

        const jsxArg = mainReturnPath.node.argument;
        if (!jsxArg || (jsxArg.type !== 'JSXElement' && jsxArg.type !== 'JSXFragment')) {
            console.log(`Skipped (Main return is not a single JSX element): ${path.relative(APP_DIR, file)}`);
            skipped++;
            continue;
        }
        
        let rootElement = jsxArg;
        if (jsxArg.type === 'JSXFragment') {
            console.log(`Skipped (Main return is a Fragment): ${path.relative(APP_DIR, file)}`);
            skipped++;
            continue;
        }

        const opening = rootElement.openingElement;
        const closing = rootElement.closingElement;
        const tagName = opening.name.name;

        if (tagName === 'ScreenWrapper' || tagName === 'FormScreen' || tagName === 'NotificacionesScreen' || tagName === 'CompartidoPedidosScreen' || tagName === 'QrScannerModal') {
            console.log(`Skipped (Already wrapped with ${tagName}): ${path.relative(APP_DIR, file)}`);
            skipped++;
            continue;
        }

        // We only want to replace SafeAreaView or View
        if (tagName !== 'SafeAreaView' && tagName !== 'View' && tagName !== 'ScrollView') {
            console.log(`Skipped (Unknown root tag ${tagName}): ${path.relative(APP_DIR, file)}`);
            skipped++;
            continue;
        }

        // Get the raw text
        const lines = code.split('\n');
        
        // Find existing imports
        let hasScreenWrapperImport = false;
        let lastImportLine = -1;
        let isExpoRouterImport = false;
        
        traverse(ast, {
            ImportDeclaration(importPath) {
                lastImportLine = Math.max(lastImportLine, importPath.node.loc.end.line - 1);
                
                if (importPath.node.source.value.includes('ScreenWrapper')) {
                    hasScreenWrapperImport = true;
                }
                
                const hasScreenWrapperSpecifier = importPath.node.specifiers.some(s => s.imported && s.imported.name === 'ScreenWrapper');
                if (importPath.node.source.value === '@/components' && hasScreenWrapperSpecifier) {
                     hasScreenWrapperImport = true;
                }
            }
        });

        let newLines = [...lines];

        // Replace the opening tag
        const startLine = opening.loc.start.line - 1;
        const endLine = opening.loc.end.line - 1;
        const openingText = lines.slice(startLine, endLine + 1).join('\n');
        
        let newOpeningText = openingText.replace(/<(SafeAreaView|View|ScrollView)/, '<ScreenWrapper');
        if (tagName === 'SafeAreaView') {
            // Keep edges if present, maybe remove className? 
            // Actually let's just let it be exactly the same but change tag to ScreenWrapper
        }
        
        // Remove 'bg-background' or 'bg-primary-600' or similar background colors since ScreenWrapper handles it
        newOpeningText = newOpeningText.replace(/\bbg-[a-zA-Z0-9\[\]#-]+\b/g, '');
        newOpeningText = newOpeningText.replace(/\s+className="\s*"/g, ''); // cleanup empty classNames
        newOpeningText = newOpeningText.replace(/\s+className=""/g, ''); 
        
        // Replace closing tag
        const closeStartLine = closing.loc.start.line - 1;
        const closeEndLine = closing.loc.end.line - 1;
        const closingText = lines.slice(closeStartLine, closeEndLine + 1).join('\n');
        const newClosingText = closingText.replace(/<\/(SafeAreaView|View|ScrollView)>/, '</ScreenWrapper>');
        
        // Apply replacements (from bottom to top to not mess up line indices)
        newLines.splice(closeStartLine, closeEndLine - closeStartLine + 1, newClosingText);
        newLines.splice(startLine, endLine - startLine + 1, newOpeningText);
        
        if (!hasScreenWrapperImport) {
            // See if we have an import from '@/components'
            let addedImport = false;
            for (let i = 0; i <= lastImportLine; i++) {
                if (newLines[i].includes("from '@/components'") || newLines[i].includes("from \"@/components\"")) {
                    newLines[i] = newLines[i].replace('{', '{ ScreenWrapper,');
                    addedImport = true;
                    break;
                }
            }
            if (!addedImport) {
                newLines.splice(lastImportLine + 1, 0, "import { ScreenWrapper } from '@/components';");
            }
        }
        
        fs.writeFileSync(file, newLines.join('\n'), 'utf8');
        console.log(`Success: Wrapped ${path.relative(APP_DIR, file)}`);
        success++;
    } catch (err) {
        console.error(`Error processing ${path.relative(APP_DIR, file)}:`, err.message);
        errors++;
    }
}

console.log(`\nFinished: ${success} processed, ${skipped} skipped, ${errors} errors.`);
