import { Platform } from "react-native";

const DrawingViewerImpl =
  Platform.OS === "web"
    ? require("./DrawingViewer.web").DrawingViewer
    : require("./DrawingViewer.native").DrawingViewer;

export const DrawingViewer = DrawingViewerImpl;
