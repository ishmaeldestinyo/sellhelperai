import React, { useState } from "react";
import {
  SafeAreaView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";

const OPENAI_API_KEY =
  "";

type RenderButtonProps = {
  label: string;
  onPress: () => void | Promise<void>;
};

const PRIMARY = "#2299FB"; // Blue
const WHITE = "#FFFFFF";
const TEXT_DARK = "#1A1A1A";
const CARD_BG = "#F3F7FF";

const App = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState<"home" | "result">("home");

  const askAI = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setResult("");

    const prompt = `Simulate mock interview questions and provide structured AI feedback for:\n\n${query}`;

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are HireMe Booster AI — a career growth assistant that gives mock interview questions, resume tips, and feedback.",
            },
            { role: "user", content: prompt },
          ],
          max_tokens: 4096,
        }),
      });


      const data = await response.json();
      setResult(data?.choices?.[0]?.message?.content ?? "Error generating response.");
      setPage("result");
    } catch {
      setResult("⚠️ Error — check internet or API key.");
      setPage("result");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    Clipboard.setString(result);
    Alert.alert("Copied to clipboard!");
  };

  const RenderButton: React.FC<RenderButtonProps> = ({ label, onPress }) => (
    <TouchableOpacity
      style={[styles.button, loading && { opacity: 0.6 }]}
      disabled={loading}
      onPress={onPress}
    >
      {loading ? (
        <ActivityIndicator size="small" color={WHITE} />
      ) : (
        <Text style={styles.buttonText}>{label}</Text>
      )}
    </TouchableOpacity>
  );

  if (page === "home") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>HireMe Booster</Text>
        <Text style={styles.subHeader}>AI Mock Interview • Career Coach</Text>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <View style={styles.card}>
            <ScrollView>
              <TextInput
                style={styles.input}
                placeholder="Describe your job role, experience, or interview goal..."
                placeholderTextColor="#7A8FA6"
                multiline
                value={query}
                onChangeText={setQuery}
              />
            </ScrollView>

            <RenderButton label="Start Interview" onPress={askAI} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => setPage("home")}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={copyToClipboard}>
          <Text style={styles.copyBtn}>Copy</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.outputCard}>
        <Text style={styles.outputText}>{result}</Text>
      </ScrollView>

      {/* Floating New Session Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setQuery("");
          setResult("");
          setPage("home");
        }}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
    paddingHorizontal: 16,
  },

  header: {
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
    color: PRIMARY,
    marginTop: 30,
  },

  subHeader: {
    textAlign: "center",
    color: TEXT_DARK,
    marginBottom: 22,
    fontSize: 15,
    opacity: 0.7,
  },

  card: {
    backgroundColor: CARD_BG,
    padding: 18,
    borderRadius: 18,
    flex: 1,
  },

  input: {
    minHeight: 160,
    color: TEXT_DARK,
    fontSize: 17,
    lineHeight: 24,
  },

  button: {
    backgroundColor: PRIMARY,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 22,
    alignItems: "center",
  },

  buttonText: {
    color: WHITE,
    fontWeight: "700",
    fontSize: 16,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 20,
  },

  backBtn: {
    color: PRIMARY,
    fontSize: 18,
    fontWeight: "700",
  },

  copyBtn: {
    color: PRIMARY,
    fontSize: 18,
    fontWeight: "700",
  },

  outputCard: {
    backgroundColor: CARD_BG,
    padding: 20,
    borderRadius: 18,
    maxHeight: "88%",
  },

  outputText: {
    color: TEXT_DARK,
    fontSize: 16,
    lineHeight: 26,
  },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: PRIMARY,
    borderRadius: 40,
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
  },

  fabText: {
    color: WHITE,
    fontSize: 38,
    marginTop: -2,
  },
});
