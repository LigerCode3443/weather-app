import { SVGType } from '@/type/type';
import Svg, { Path } from 'react-native-svg';

export const Plus = ({ height, width, color }: SVGType) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill={color}>
      <Path
        d="M7 12L12 12M12 12L17 12M12 12V7M12 12L12 17"
        stroke="#000000"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </Svg>
  );
};
