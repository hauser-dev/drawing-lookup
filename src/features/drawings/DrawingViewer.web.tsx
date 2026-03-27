import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { type DrawingRecord } from "../../services/drawingService";

type DrawingViewerProps = {
  drawing: DrawingRecord;
  contentOnly?: boolean;
};

export function DrawingViewer({ drawing, contentOnly = false }: DrawingViewerProps) {
  return (
    <View style={[styles.container, contentOnly ? styles.contentOnlyContainer : null]}>
      {!contentOnly ? (
        <View style={styles.meta}>
          <Text style={styles.sku}>{drawing.sku}</Text>
        </View>
      ) : null}

      <View style={[styles.viewer, contentOnly ? styles.contentOnlyViewer : null]}>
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
    gap: 12
  },
  contentOnlyContainer: {
    flex: 1,
    gap: 0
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
  viewer: {
    flex: 1,
    minHeight: 320,
    overflow: "hidden",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d6d3d1",
    backgroundColor: "#f5f5f4"
  },
  contentOnlyViewer: {
    flex: 1,
    minHeight: 0
  }
});
