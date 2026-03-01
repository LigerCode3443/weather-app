import { Text as DefaultText, View as DefaultView } from 'react-native';

import Colors from '@/constants/Colors';

export type TextProps = DefaultText['props'] & { lightColor?: string; darkColor?: string };
export type ViewProps = DefaultView['props'] & { lightColor?: string; darkColor?: string };

export function useThemeColor(_props: { light?: string; dark?: string }, colorName: keyof typeof Colors) {
  return Colors[colorName as keyof typeof Colors];
}

export function Text(props: TextProps) {
  const { style, ...otherProps } = props;
  return <DefaultText style={[{ color: Colors.text }, style]} {...otherProps} />;
}

export function View(props: ViewProps) {
  const { style, ...otherProps } = props;
  return <DefaultView style={[{ backgroundColor: Colors.background }, style]} {...otherProps} />;
}
