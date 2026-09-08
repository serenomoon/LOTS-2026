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
// components/ActionCard.tsx
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { CustomButton } from './CustomButton';
import { FontAwesome6 } from '@expo/vector-icons';

export function ActionCard({
  imageUri,
  title,
  subtitle,
  detailText,
  timeAgo,
  statusBadgeText = "Pendiente de revisión",
  onDetailPress,
  onAccept,
  onReject,
  detailButtonText = "Ver Fotos ›",
  // Nuevos props para personalizar botones
  acceptText = "✓",
  rejectText = "✕",
  acceptIcon,
  rejectIcon,
  acceptVariant = "primary",
  rejectVariant = "secondary",
}) {
  return (
    <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-4 mb-3 shadow-lg">
      {/* SECCIÓN SUPERIOR: Foto + Info + Botones de Acción */}
      <View className="flex-row items-center justify-between">
        {/* Avatar / Foto */}
        <Image
          source={{ uri: imageUri || 'https://via.placeholder.com/150' }}
          className="w-14 h-14 rounded-xl mr-3 border border-primary-400/50"
        />

        {/* Información Central */}
        <View className="flex-1 mr-2">
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-bone-100 text-base flex-1 mr-1" numberOfLines={1}>
              {title}
            </Text>
            {timeAgo && (
              <View className="bg-primary-800/80 px-2 py-0.5 rounded-md border border-primary-500/20">
                <Text className="text-[10px] text-primary-300 font-medium">{timeAgo}</Text>
              </View>
            )}
          </View>

          {subtitle && (
            <Text className="text-xs text-primary-200 font-semibold mt-0.5">
              {subtitle}
            </Text>
          )}

          {detailText && (
            <Text className="text-xs text-primary-300/80 mt-0.5" numberOfLines={1}>
              {detailText}
            </Text>
          )}
        </View>

        {/* Botones de Acción ✓ / ✕ */}
        <View className="flex-row gap-x-2">
          {onAccept && (
            <CustomButton
              textContent={acceptText}
              icon={acceptIcon}
              variant={acceptVariant}
              size="sm"
              onPress={onAccept}
            />
          )}
          {onReject && (
            <CustomButton
              textContent={rejectText}
              icon={rejectIcon}
              variant={rejectVariant}
              size="sm"
              onPress={onReject}
            />
          )}
        </View>
      </View>

      {/* SECCIÓN INFERIOR: Estado + Enlace de Detalle */}
      {(statusBadgeText || onDetailPress) && (
        <View className="border-t border-primary-500/20 pt-2.5 mt-3 flex-row items-center justify-between">
          {statusBadgeText ? (
            <View className="flex-row items-center flex-1 mr-2">
              <View className="w-2 h-2 rounded-full bg-emerald-400 mr-2" />
              <Text className="text-xs text-primary-200 font-medium" numberOfLines={1}>
                {statusBadgeText}
              </Text>
            </View>
          ) : <View />}

          {onDetailPress && (
            <TouchableOpacity onPress={onDetailPress} activeOpacity={0.7}>
              <Text className="text-xs font-bold text-[#2b9e82]">
                {detailButtonText}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}