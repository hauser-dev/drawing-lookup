import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";

import { type DrawingRecord } from "../../services/drawingService";

type DrawingViewerProps = {
  drawing: DrawingRecord;
};

export function DrawingViewer({ drawing }: DrawingViewerProps) {
  const [loadError, setLoadError] = useState<string | null>(null);

  const sourceUri = `https://docs.google.com/gview?embedded=1&rm=minimal&url=${encodeURIComponent(
    drawing.pdfUrl
  )}`;

  return (
    <View style={styles.container}>
      <View style={styles.meta}>
        <Text style={styles.sku}>{drawing.sku}</Text>
        <Text style={styles.caption}>Filename match: {drawing.fileName}</Text>
      </View>

      <View style={styles.viewer}>
        <WebView
          source={{ uri: sourceUri }}
          style={styles.viewerSurface}
          startInLoadingState
          onError={(event) => setLoadError(event.nativeEvent.description)}
        />
      </View>
      {loadError ? (
        <Text style={styles.errorText}>
          PDF preview failed to load in-app. Open this URL in your browser: {drawing.pdfUrl}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  caption: {
    fontSize: 13,
    color: "#6b7280"
  },
  viewer: {
    height: 420,
    overflow: "hidden",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d6d3d1",
    backgroundColor: "#f5f5f4"
  },
  viewerSurface: {
    width: "100%",
    height: "100%",
    backgroundColor: "#f5f5f4"
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 13,
    lineHeight: 19
  }
});
