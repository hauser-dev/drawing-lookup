import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { type DrawingRecord } from "../../services/drawingService";

type DrawingViewerProps = {
  drawing: DrawingRecord;
};

export function DrawingViewer({ drawing }: DrawingViewerProps) {
  return (
    <View style={styles.container}>
      <View style={styles.meta}>
        <Text style={styles.sku}>{drawing.sku}</Text>
        <Text style={styles.title}>{drawing.title}</Text>
        <Text style={styles.caption}>Filename match: {drawing.fileName}</Text>
      </View>

      <View style={styles.viewer}>
        <iframe
          title={`Drawing ${drawing.sku}`}
          src={drawing.pdfUrl}
          style={iframeStyle}
        />
      </View>
    </View>
  );
}

const iframeStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  border: "none",
  backgroundColor: "#f5f5f4"
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12
  },
  meta: {
    gap: 4
  },
  sku: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#92400e"
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827"
  },
  caption: {
    fontSize: 13,
    color: "#6b7280"
  },
  viewer: {
    flex: 1,
    minHeight: 320,
    overflow: "hidden",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d6d3d1",
    backgroundColor: "#f5f5f4"
  }
});
