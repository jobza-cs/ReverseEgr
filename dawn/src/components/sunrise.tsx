import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

/** Original illustration: a sun rising over layered hills, with a few stars. */
export function Sunrise({ size = 220 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 200 160">
      <Defs>
        <RadialGradient id="sun" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFE7A3" />
          <Stop offset="70%" stopColor="#F7C25A" />
          <Stop offset="100%" stopColor="#F0844B" />
        </RadialGradient>
      </Defs>
      <Circle cx="100" cy="100" r="70" fill="#F7C25A" opacity={0.12} />
      <Circle cx="100" cy="100" r="52" fill="#F7C25A" opacity={0.18} />
      <Circle cx="100" cy="100" r="38" fill="url(#sun)" />
      <Circle cx="30" cy="22" r="2" fill="#fff" opacity={0.9} />
      <Circle cx="168" cy="30" r="1.6" fill="#fff" opacity={0.8} />
      <Circle cx="150" cy="12" r="1.2" fill="#fff" opacity={0.7} />
      <Circle cx="52" cy="48" r="1.2" fill="#fff" opacity={0.6} />
      <Path d="M0 120 Q50 92 100 112 T200 104 V160 H0 Z" fill="#7A2E6E" />
      <Path d="M0 134 Q60 112 120 130 T200 124 V160 H0 Z" fill="#3A1F5C" />
      <Path d="M0 148 Q70 134 140 146 T200 142 V160 H0 Z" fill="#1E1638" />
    </Svg>
  );
}
