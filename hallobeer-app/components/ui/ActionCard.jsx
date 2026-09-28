// import { View, Text, Image, TouchableOpacity } from 'react-native';
// import { CustomButton } from './CustomButton';

// export function ActionCard({
//   imageUri,
//   title,
//   subtitle,
//   detailText,
//   timeAgo,
//   statusBadgeText = "Pendiente de revisión",
//   onDetailPress,
//   onAccept,
//   onReject,
//   detailButtonText = "Ver Fotos ›"
// }) {
//   return (
//     <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-4 mb-3 shadow-lg">
//       {/* SECCIÓN SUPERIOR: Foto + Info + Botones de Acción */}
//       <View className="flex-row items-center justify-between">
//         {/* Avatar / Foto */}
//         <Image
//           source={{ uri: imageUri || 'https://via.placeholder.com/150' }}
//           className="w-14 h-14 rounded-xl mr-3 border border-primary-400/50"
//         />

//         {/* Información Central */}
//         <View className="flex-1 mr-2">
//           <View className="flex-row items-center justify-between">
//             <Text className="font-bold text-bone-100 text-base flex-1 mr-1" numberOfLines={1}>
//               {title}
//             </Text>
//             {timeAgo && (
//               <View className="bg-primary-800/80 px-2 py-0.5 rounded-md border border-primary-500/20">
//                 <Text className="text-[10px] text-primary-300 font-medium">{timeAgo}</Text>
//               </View>
//             )}
//           </View>

//           {subtitle && (
//             <Text className="text-xs text-primary-200 font-semibold mt-0.5">
//               {subtitle}
//             </Text>
//           )}

//           {detailText && (
//             <Text className="text-xs text-primary-300/80 mt-0.5" numberOfLines={1}>
//               {detailText}
//             </Text>
//           )}
//         </View>

//         {/* Botones de Acción ✓ / ✕ */}
//         <View className="flex-row gap-x-2">
//           {onAccept && (
//             <CustomButton
//               textContent="✓"
//               variant="primary"
//               size="sm"
//               onPress={onAccept}
//             />
//           )}
//           {onReject && (
//             <CustomButton
//               textContent="✕"
//               variant="secondary"
//               size="sm"
//               onPress={onReject}
//             />
//           )}
//         </View>
//       </View>

//       {/* SECCIÓN INFERIOR: Estado + Enlace de Detalle */}
//       {(statusBadgeText || onDetailPress) && (
//         <View className="border-t border-primary-500/20 pt-2.5 mt-3 flex-row items-center justify-between">
//           {statusBadgeText ? (
//             <View className="flex-row items-center flex-1 mr-2">
//               <View className="w-2 h-2 rounded-full bg-emerald-400 mr-2" />
//               <Text className="text-xs text-primary-200 font-medium" numberOfLines={1}>
//                 {statusBadgeText}
//               </Text>
//             </View>
//           ) : <View />}

//           {onDetailPress && (
//             <TouchableOpacity onPress={onDetailPress} activeOpacity={0.7}>
//               <Text className="text-xs font-bold text-[#2b9e82]">
//                 {detailButtonText}
//               </Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       )}
//     </View>
//   );
// }
import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from './CustomButton';
import { TextApp } from './text';

export function ActionCard({
  imageUri,
  title,
  subtitle,
  tableNumber,
  dateText,
  detailText,
  timeAgo,
  statusBadgeText = "Pendiente de revisión",
  onDetailPress,
  onAccept,
  onReject,
  detailButtonText = "Ver detalles",
  acceptText,
  rejectText,
  acceptIcon,
  rejectIcon,
  acceptVariant = "primary",
  rejectVariant = "danger",
  acceptDisabled = false,
  rejectDisabled = false,
  details = [],
}) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = Array.isArray(details) && details.length > 0;

  const handleToggleDetails = () => {
    if (onDetailPress) {
      onDetailPress();
      return;
    }

    setExpanded((prev) => !prev);
  };

  const formattedTable = tableNumber
    ? String(tableNumber).toUpperCase().startsWith('MESA')
      ? String(tableNumber).replace(/Mesa\s*#?/i, '#')
      : String(tableNumber).startsWith('#')
        ? tableNumber
        : `#${tableNumber}`
    : null;

  const renderActionButton = ({
    onPress,
    variant,
    text,
    icon,
    isDanger,
    disabled = false,
  }) => {
    if (!onPress && !disabled && !text) return null;

    return (
      <CustomButton
        variant={variant}
        size="sm"
        textContent={text}
        disabled={disabled}
        containerClassName="flex-1 py-2.5 px-3 rounded-xl justify-center items-center shadow-md"
        textClassName="text-lg font-black"
        onPress={onPress}
      >
        {!text && (icon || <Ionicons name={isDanger ? 'close' : 'checkmark'} size={22} color={isDanger ? '#FFFFFF' : '#153805'} />)}
      </CustomButton>
    );
  };

  const hasActionButtons = Boolean(onAccept || onReject || acceptText || acceptDisabled);

  return (
    <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-4 mb-3.5 shadow-lg">
      {/* SECCIÓN SUPERIOR: Foto estirada al alto del contenido + Información vertical a la derecha */}
      <View className="flex-row items-stretch">
        <Image
          source={{ uri: imageUri || 'https://via.placeholder.com/150' }}
          className="w-20 rounded-2xl mr-3.5 border border-primary-400/50 shrink-0 self-stretch"
          style={{ height: '100%', minHeight: 80 }}
          resizeMode="cover"
        />

        <View className="flex-1 justify-center">
          {/* Fila 1: Badges de Mesa y Tiempo */}
          {(formattedTable || dateText || timeAgo) && (
            <View className="flex-row items-center gap-x-2 mb-1.5 flex-wrap">
              {formattedTable && (
                <View className="bg-accent-500 px-3 py-1 rounded-lg">
                  <TextApp className="text-base text-primary-900 font-black">
                    {formattedTable}
                  </TextApp>
                </View>
              )}

              {(dateText || timeAgo) && (
                <View className="bg-primary-900 px-3 py-1 rounded-lg border border-primary-400/40">
                  <TextApp className="text-base text-accent-400 font-extrabold">
                    {dateText ? `${dateText} · ${timeAgo}` : timeAgo}
                  </TextApp>
                </View>
              )}
            </View>
          )}

          {/* Fila 2: Nombre / Título Principal */}
          <TextApp className="font-black text-bone-100 text-2xl mb-0.5" numberOfLines={1}>
            {title}
          </TextApp>

          {/* Fila 3: Subtítulo (ej: Total, DNI) */}
          {subtitle && (
            <TextApp className="text-base text-bone-200 font-bold mt-0.5" numberOfLines={1}>
              {subtitle}
            </TextApp>
          )}

          {/* Fila 4: Detalle extra (ej: ítems, email) */}
          {/* {detailText && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-1" contentContainerStyle={{ paddingRight: 20 }}>
              <TextApp className="text-sm text-bone-300 font-medium">
                {detailText}
              </TextApp>
            </ScrollView>
          )} */}
        </View>
      </View>

      {/* SECCIÓN MEDIA: Botones de Acción Pasados Abajo */}
      {hasActionButtons && (
        <View className="flex-row gap-x-3 mt-2.5 pt-2.5 border-t border-primary-500/20 items-center">
          {renderActionButton({
            onPress: onAccept,
            variant: acceptVariant,
            text: acceptText,
            icon: acceptIcon,
            isDanger: false,
            disabled: acceptDisabled,
          })}
          {(onReject || rejectDisabled) && renderActionButton({
            onPress: onReject,
            variant: rejectVariant,
            text: rejectText,
            icon: rejectIcon,
            isDanger: true,
            disabled: rejectDisabled,
          })}
        </View>
      )}

      {/* SECCIÓN INFERIOR: Estado + Enlace de Detalle */}
      {(statusBadgeText || hasDetails || onDetailPress) && (
        <View className="border-t border-primary-500/30 pt-3 mt-3">
          <View className="flex-row items-center justify-between">
            {statusBadgeText ? (
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-2.5 h-2.5 rounded-full bg-accent-500 mr-2 shrink-0" />
                <TextApp className="text-sm text-bone-100 font-bold" numberOfLines={1}>
                  {statusBadgeText}
                </TextApp>
              </View>
            ) : <View />}

            {(hasDetails || onDetailPress) && (
              <TouchableOpacity onPress={handleToggleDetails} activeOpacity={0.7} className="py-1 px-1">
                <TextApp className="text-base font-black text-accent-400">
                  {onDetailPress ? detailButtonText : expanded ? 'Ocultar detalles' : detailButtonText}
                </TextApp>
              </TouchableOpacity>
            )}
          </View>

          {hasDetails && expanded && (
            <View className="mt-3 bg-primary-800/60 border border-primary-500/30 rounded-xl p-3.5">
              {details.map((item, index) => {
                const precioNum = parseFloat(item.precio || 0);
                const cantNum = item.cantidad || 1;
                const totalCalculado = item.totalItem !== undefined && item.totalItem !== null && item.totalItem !== 0
                  ? parseFloat(item.totalItem)
                  : (precioNum * cantNum);

                const isPropina = item.isPropina || item.nombre?.toLowerCase().includes('propina');
                const isDescuento = item.isDescuento || item.nombre?.toLowerCase().includes('descuento');

                let rowBg = '';
                let textColor = 'text-bone-100';
                let qtyColor = 'text-accent-400';
                let totalColor = 'text-accent-500';

                if (isPropina) {
                  rowBg = 'bg-yellow-500/10 px-2 rounded-lg my-1 border border-yellow-500/30';
                  textColor = 'text-yellow-400';
                  qtyColor = 'text-yellow-400';
                  totalColor = 'text-yellow-400';
                } else if (isDescuento) {
                  rowBg = 'bg-emerald-500/10 px-2 rounded-lg my-1 border border-emerald-500/30';
                  textColor = 'text-emerald-400';
                  qtyColor = 'text-emerald-400';
                  totalColor = 'text-emerald-400';
                }

                return (
                  <View key={`${item.nombre}-${index}`} className={`flex-row justify-between items-center py-2 border-b border-primary-500/15 last:border-b-0 ${rowBg}`}>
                    <View className="flex-1 mr-3">
                      <TextApp className={`text-base font-bold ${textColor}`} numberOfLines={2}>
                        {item.nombre}
                      </TextApp>
                      {precioNum > 0 && !isPropina && !isDescuento && (
                        <TextApp className="text-xs text-bone-300 font-semibold mt-0.5">
                          ${precioNum.toLocaleString('es-AR', { minimumFractionDigits: 2 })} c/u
                        </TextApp>
                      )}
                    </View>
                    <View className="items-end">
                      <TextApp className={`text-base font-black ${qtyColor}`}>
                        {cantNum}x
                      </TextApp>
                      {totalCalculado !== 0 && (
                        <TextApp className={`text-sm font-extrabold ${totalColor} mt-0.5`}>
                          {totalCalculado < 0
                            ? `-$${Math.abs(totalCalculado).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`
                            : `$${totalCalculado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
                        </TextApp>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}
    </View>
  );
}