import { StyleSheet, Text } from "react-native";

export const Header = ({ title, subtitle }:
    { title: string; subtitle: string }
) => {
  return (
    <>
    <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          </>
  );
}

const styles = StyleSheet.create({
      title: {
    fontSize: 26,
    fontWeight: '700'
  },
  subtitle: {
    color: '#666',
    marginBottom: 16
  },
})