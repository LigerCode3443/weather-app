import { Platform, StyleSheet, Text, View } from 'react-native';

type ToastParams = {
  text1?: string;
  text2?: string;
  type?: string;
};

const TOAST_COLORS: Record<string, { bg: string; border: string }> = {
  success: { bg: '#4c669f', border: '#007AFF' },
  error: { bg: '#4c669f', border: '#E74C3C' },
  info: { bg: '#4c669f', border: '#95A5A6' },
};

function CustomToast({ text1, text2, type = 'success' }: ToastParams) {
  const { bg, border } = TOAST_COLORS[type] ?? TOAST_COLORS.info;

  return (
    <View style={[styles.toast, { backgroundColor: bg, borderLeftColor: border }]}>
      <View style={styles.content}>
        {text1 ? <Text style={styles.text1}>{text1}</Text> : null}
        {text2 ? <Text style={styles.text2}>{text2}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    minHeight: 60,
    width: '90%',
    borderRadius: 12,
    borderLeftWidth: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  content: {
    flex: 1,
  },
  text1: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  text2: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    marginTop: 2,
  },
});

const toastConfig = {
  success: (props: ToastParams) => <CustomToast {...props} type="success" />,
  error: (props: ToastParams) => <CustomToast {...props} type="error" />,
  info: (props: ToastParams) => <CustomToast {...props} type="info" />,
};

export default toastConfig;
