import { SVGType } from '@/type/type';
import Svg, { Path } from 'react-native-svg';

export const ArrowBack = ({ height, width, color }: SVGType) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill={color}>
      <Path
        d="M4 12H20M4 12L8 8M4 12L8 16"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};
