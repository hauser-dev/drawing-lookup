import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";

import { Button } from "./src/components/ui/Button";
import { Card } from "./src/components/ui/Card";
import { Input } from "./src/components/ui/Input";
import { SegmentedControl } from "./src/components/ui/SegmentedControl";
import { DrawingViewer } from "./src/features/drawings/DrawingViewer";
import { searchDrawingBySku, type DrawingRecord } from "./src/services/drawingService";

type LookupMode = "manual" | "scan";

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<LookupMode>("manual");
  const [skuInput, setSkuInput] = useState("");
  const [selectedDrawing, setSelectedDrawing] = useState<DrawingRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPdfFullscreenOpen, setIsPdfFullscreenOpen] = useState(false);
  const [cameraPermission, requestPermission] = useCameraPermissions();
  const [scanLocked, setScanLocked] = useState(false);
  const [isScanSessionActive, setIsScanSessionActive] = useState(false);

  const scannerReady =
    mode === "scan" && cameraPermission?.granted && isScanSessionActive;
  useEffect(() => {
    if (mode === "manual") {
      setScanLocked(false);
      setIsScanSessionActive(false);
    }
  }, [mode]);

  const runLookup = async (sku: string) => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const drawing = await searchDrawingBySku(sku);
      if (!drawing) {
        setSelectedDrawing(null);
        setErrorMessage("No drawing was found for that SKU.");
        return;
      }

      setSelectedDrawing(drawing);
      setSkuInput(drawing.sku);
    } catch (error) {
      console.error(error);
      setSelectedDrawing(null);
      const message =
        error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

      if (message.includes("row-level security")) {
        setErrorMessage(
          "Lookup is blocked by Supabase row-level security. Add a drawings table row for this SKU or allow read access for your current app role."
        );
        return;
      }

      setErrorMessage("The drawing lookup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleManualLookup = async () => {
    const trimmed = skuInput.trim();
    if (!trimmed) {
      Alert.alert("Enter a SKU", "Please enter a SKU code before searching.");
      return;
    }

    await runLookup(trimmed);
  };

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (scanLocked || loading) {
      return;
    }

    setScanLocked(true);
    setIsScanSessionActive(false);
    setSkuInput(data);
    await runLookup(data);
  };

  const handleRequestPermission = async () => {
    const response = await requestPermission();
    if (!response.granted) {
      Alert.alert(
        "Camera access needed",
        "Enable camera permission to scan barcodes on Android."
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        style={styles.pageScroll}
        contentContainerStyle={styles.pageScrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.eyebrow}>Hauser Industries</Text>
            <Text style={styles.title}>Drawing Lookup</Text>
            <Text style={styles.subtitle}>
              Search product drawings by SKU or scan a barcode that contains the SKU.
            </Text>
          </View>

          <Card>
            <Text style={styles.sectionTitle}>Lookup Mode</Text>
            <SegmentedControl
              value={mode}
              options={[
                { label: "Manual", value: "manual" },
                { label: "Scan", value: "scan" }
              ]}
              onChange={(nextValue) => setMode(nextValue as LookupMode)}
            />

            {mode === "manual" ? (
              <View style={styles.manualSection}>
                <Input
                  label="SKU Code"
                  placeholder="Example: ABC-1234"
                  value={skuInput}
                  autoCapitalize="characters"
                  onChangeText={setSkuInput}
                />
                <Button title="Find Drawing" onPress={handleManualLookup} disabled={loading} />
              </View>
            ) : (
              <View style={styles.scanSection}>
                {!cameraPermission?.granted ? (
                  <Button title="Enable Camera" onPress={handleRequestPermission} />
                ) : (
                  <>
                    {scannerReady ? (
                      <View style={styles.cameraFrame}>
                        <CameraView
                          style={styles.camera}
                          barcodeScannerSettings={{
                            barcodeTypes: [
                              "ean13",
                              "ean8",
                              "upc_a",
                              "upc_e",
                              "code128",
                              "code39",
                              "qr"
                            ]
                          }}
                          onBarcodeScanned={handleBarcodeScanned}
                        />
                      </View>
                    ) : null}
                    <View style={styles.scanActions}>
                      <Button
                        title="Scan"
                        variant="secondary"
                        onPress={() => {
                          setScanLocked(false);
                          setIsScanSessionActive(true);
                        }}
                      />
                      {!scannerReady ? (
                        <Text style={styles.scanValue}>
                          Camera will open when you press Scan Again.
                        </Text>
                      ) : null}
                      <Text style={styles.scanValue}>
                        Last scan: {skuInput ? skuInput : "No barcode scanned yet"}
                      </Text>
                    </View>
                  </>
                )}
              </View>
            )}
          </Card>

          <Card style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Text style={styles.sectionTitle}>Drawing Viewer</Text>
              {selectedDrawing ? (
                <Button
                  title="Fullscreen"
                  variant="secondary"
                  onPress={() => setIsPdfFullscreenOpen(true)}
                />
              ) : null}
              {loading ? <ActivityIndicator color="#111827" /> : null}
            </View>

            {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

            {selectedDrawing ? (
              <>
                <DrawingViewer drawing={selectedDrawing} />
              </>
            ) : (
              <ScrollView
                style={styles.emptyState}
                contentContainerStyle={styles.emptyStateContent}
              >
                <Text style={styles.emptyBody}>
                  Search for SKU to load the drawing
                </Text>
              </ScrollView>
            )}
          </Card>
        </View>
      </ScrollView>
      <Modal
        visible={isPdfFullscreenOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setIsPdfFullscreenOpen(false)}
      >
        <View style={styles.pdfModalSafeArea}>
          {selectedDrawing ? (
            <View style={[styles.pdfModalContent, { paddingTop: insets.top }]}>
              <DrawingViewer drawing={selectedDrawing} contentOnly />
            </View>
          ) : null}
          <Pressable
            onPress={() => setIsPdfFullscreenOpen(false)}
            style={[styles.backButton, { top: insets.top + 12 }]}
            accessibilityRole="button"
            accessibilityLabel="Back to home page"
            hitSlop={8}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f6f3ee"
  },
  pageScroll: {
    flex: 1
  },
  pageScrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
    justifyContent: "center"
  },
  container: {
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 16
  },
  header: {
    gap: 6
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.8,
    color: "#92400e",
    textTransform: "uppercase"
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#111827"
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#4b5563"
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827"
  },
  manualSection: {
    gap: 12
  },
  scanSection: {
    gap: 12
  },
  cameraFrame: {
    height: 220,
    overflow: "hidden",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#d6d3d1",
    backgroundColor: "#0f172a"
  },
  camera: {
    flex: 1
  },
  scanActions: {
    gap: 10
  },
  scanValue: {
    fontSize: 13,
    color: "#57534e"
  },
  resultCard: {
    minHeight: 380
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 14,
    lineHeight: 20
  },
  emptyState: {
    flex: 1
  },
  emptyStateContent: {
    minHeight: 240,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    gap: 8
  },
  emptyBody: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    color: "#4b5563"
  },
  pdfModalSafeArea: {
    flex: 1,
    backgroundColor: "#ffffff"
  },
  pdfModalContent: {
    flex: 1
  },
  backButton: {
    position: "absolute",
    right: 12,
    zIndex: 10,
    elevation: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#111827",
    backgroundColor: "#111827",
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  backButtonText: {
    color: "#f9fafb",
    fontSize: 13,
    fontWeight: "700"
  }
});
