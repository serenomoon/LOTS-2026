import { Text, View } from 'react-native';
import { ModalApp } from '../../components/modal';

const Test = () => {
    return (
        <View>
            <Text className="color-black">Hola</Text>
            <ModalApp 
                texto="todo mal"
                title="hola"
                // buttons={<Text>Boton</Text>} ejemplo
                bgcolor='bg-red-400'
            />
        </View>
    );
}

export default Test;
