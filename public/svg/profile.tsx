import { SVGType } from '@/type/type';
import Svg, { Path } from 'react-native-svg';

export const Profile = ({ height, width, color }: SVGType) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
      <Path
        fill={color}
        fillRule="evenodd"
        d="M10,10 C7.794,10 6,8.206 6,6 C6,3.794 7.794,2 10,2 C12.206,2 14,3.794 14,6 C14,8.206 12.206,10 10,10 M13.758,10.673 C15.124,9.574 16,7.89 16,6 C16,2.686 13.314,0 10,0 C6.686,0 4,2.686 4,6 C4,7.89 4.876,9.574 6.242,10.673 C2.583,12.048 0,15.445 0,20 L2,20 C2,15 5.589,12 10,12 C14.411,12 18,15 18,20 L20,20 C20,15.445 17.417,12.048 13.758,10.673"
      />
    </Svg>
  );
};
