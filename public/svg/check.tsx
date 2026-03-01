import { SVGType } from '@/type/type';
import Svg, { Path } from 'react-native-svg';

export const Check = ({ height, width, color }: SVGType) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 1024 1024" fill={color}>
      <Path
        fill={color}
        d="M77.248 415.04a64 64 0 0 1 90.496 0l226.304 226.304L846.528 188.8a64 64 0 1 1 90.56 90.496l-543.04 543.04-316.8-316.8a64 64 0 0 1 0-90.496z"
      />
    </Svg>
  );
};
