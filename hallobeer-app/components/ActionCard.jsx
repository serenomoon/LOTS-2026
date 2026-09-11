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
import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from './CustomButton';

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
  detailButtonText = "Ver detalles",
  acceptText,
  rejectText,
  acceptIcon,
  rejectIcon,
  acceptVariant = "primary",
  rejectVariant = "danger",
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

  return (
    <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-4 mb-3 shadow-lg">
      <View className="flex-row items-center justify-between">
        <Image
          source={{ uri: imageUri || 'https://via.placeholder.com/150' }}
          className="w-14 h-14 rounded-xl mr-3 border border-primary-400/50"
        />

        <View className="flex-1 mr-2">
          <Text className="font-bold text-bone-100 text-xl" numberOfLines={1}>
            {title}
          </Text>

          {(subtitle || timeAgo) && (
            <View className="flex-row items-center gap-x-2 mt-0.5">
              {subtitle && (
                <Text className="text-[13px] text-bone-200 font-semibold">
                  {subtitle}
                </Text>
              )}
              {timeAgo && (
                <View className="bg-primary-900 px-1.5 py-0.5 rounded-md border border-primary-400/40">
                  <Text className="text-[12px] text-accent-400 font-bold">{timeAgo}</Text>
                </View>
              )}
            </View>
          )}

          {detailText && (
            <Text className="text-[12px] text-bone-200 font-medium mt-0.5" numberOfLines={1}>
              {detailText}
            </Text>
          )}
        </View>

        <View className="flex-row gap-x-2.5 items-center">
          {onAccept && (
            <CustomButton
              variant={acceptVariant}
              size="none"
              containerClassName="w-12 h-12 rounded-2xl items-center justify-center"
              onPress={onAccept}
            >
              {acceptIcon || <Ionicons name="checkmark" size={26} color="#153805" />}
            </CustomButton>
          )}
          {onReject && (
            <CustomButton
              variant={rejectVariant}
              size="none"
              containerClassName="w-12 h-12 rounded-2xl items-center justify-center"
              onPress={onReject}
            >
              {rejectIcon || <Ionicons name="close" size={26} color="#FFFFFF" />}
            </CustomButton>
          )}
        </View>
      </View>

      {(statusBadgeText || hasDetails || onDetailPress) && (
        <View className="border-t border-primary-500/30 pt-2.5 mt-3">
          <View className="flex-row items-center justify-between">
            {statusBadgeText ? (
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-2.5 h-2.5 rounded-full bg-accent-500 mr-2" />
                <Text className="text-sm text-bone-100 font-semibold" numberOfLines={1}>
                  {statusBadgeText}
                </Text>
              </View>
            ) : <View />}

            {(hasDetails || onDetailPress) && (
              <TouchableOpacity onPress={handleToggleDetails} activeOpacity={0.7}>
                <Text className="text-sm font-extrabold text-accent-400">
                  {onDetailPress ? detailButtonText : expanded ? 'Ocultar detalles' : detailButtonText}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {hasDetails && expanded && (
            <View className="mt-3 bg-primary-800/50 border border-primary-500/20 rounded-xl p-2">
              {details.map((item, index) => (
                <View key={`${item.nombre}-${index}`} className="flex-row justify-between items-center py-1 border-b border-primary-500/10 last:border-b-0">
                  <Text className="text-xs text-bone-100 flex-1 mr-2" numberOfLines={2}>
                    {item.nombre}
                  </Text>
                  <Text className="text-xs font-bold text-accent-400">
                    {item.cantidad}x
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}