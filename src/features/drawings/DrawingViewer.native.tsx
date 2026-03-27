import React, { useState } from "react";
import { StyleSheet, Text, UIManager, View } from "react-native";

import { type DrawingRecord } from "../../services/drawingService";

type DrawingViewerProps = {
  drawing: DrawingRecord;
  contentOnly?: boolean;
};

export function DrawingViewer({ drawing, contentOnly = false }: DrawingViewerProps) {
  const [loadError, setLoadError] = useState<string | null>(null);

  const sourceUri = drawing.pdfUrl;
  const Pdf = getPdfComponent();
  const hasPdfNativeModule =
    Boolean(UIManager.getViewManagerConfig?.("RNPDFPdfView")) ||
    Boolean(UIManager.getViewManagerConfig?.("RCTPdf"));

  return (
    <View style={[styles.container, contentOnly ? styles.contentOnlyContainer : null]}>
      {!contentOnly ? (
        <View style={styles.meta}>
          <Text style={styles.sku}>{drawing.sku}</Text>
        </View>
      ) : null}

      {Pdf && hasPdfNativeModule ? (
        <View style={[styles.viewer, contentOnly ? styles.contentOnlyViewer : null]}>
          <Pdf
            source={{ uri: sourceUri, cache: true }}
            style={styles.viewerSurface}
            trustAllCerts={false}
            onLoadComplete={() => setLoadError(null)}
            onError={(error: unknown) => setLoadError(String(error))}
          />
        </View>
      ) : (
        <Text style={styles.errorText}>
          PDF native module is unavailable in this build. Rebuild Android app (not Expo Go) to
          enable in-app PDF rendering.
        </Text>
      )}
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
    height: 420,
    overflow: "hidden",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d6d3d1",
    backgroundColor: "#f5f5f4"
  },
  contentOnlyViewer: {
    flex: 1,
    height: "100%",
    borderRadius: 0,
    borderWidth: 0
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

function getPdfComponent() {
  try {
    return require("react-native-pdf").default;
  } catch (error) {
    return null;
  }
}
