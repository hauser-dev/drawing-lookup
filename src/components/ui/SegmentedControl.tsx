import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Segment = {
  label: string;
  value: string;
};

type SegmentedControlProps = {
  value: string;
  options: Segment[];
  onChange: (value: string) => void;
};

export function SegmentedControl({
  value,
  options,
  onChange
}: SegmentedControlProps) {
  return (
    <View style={styles.wrapper}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            style={[styles.option, active ? styles.activeOption : null]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.label, active ? styles.activeLabel : null]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    borderRadius: 16,
    backgroundColor: "#ede7dc",
    padding: 4
  },
  option: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  activeOption: {
    backgroundColor: "#fffdf9"
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#57534e"
  },
  activeLabel: {
    color: "#111827"
  }
});
