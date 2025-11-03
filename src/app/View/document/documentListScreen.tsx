import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  LayoutAnimation,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db, auth } from "../../../app/config/firebaseConfig"; // 🔹 auth adicionado

const kPrimary = "#0A57CC";

interface FirestoreDoc {
  id: string;
  type: string;
  ownerName: string;
  status: string;
  createdAt?: any;
  [key: string]: any;
}

export default function DocumentListScreen({ route, navigation }: any) {
  const { type, isMyReports } = route.params || {};
  const [docs, setDocs] = useState<FirestoreDoc[]>([]);
  const [queryText, setQueryText] = useState("");
  const [tab, setTab] =
    useState<"PERDIDO" | "ENCONTRADO" | "DEVOLVIDO">("PERDIDO");
  const [showFilters, setShowFilters] = useState(true);
  const [selectedType, setSelectedType] = useState<string>("Todos");

  // === 🔹 Carregar documentos ===
  useEffect(() => {
    const fetchDocs = async () => {
      try {
        let colName = "";
        if (tab === "PERDIDO") colName = "lost_documents";
        else if (tab === "ENCONTRADO") colName = "found_documents";
        else if (tab === "DEVOLVIDO") colName = "returned_documents";

        const colRef = collection(db, colName);
        let q;

        // 🔹 Se for “Minhas Ocorrências”: traz apenas do usuário logado
        if (isMyReports) {
          const user = auth.currentUser;
          if (!user) return; // Evita erro se usuário não estiver logado
          q = query(
            colRef,
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
          );
        } 
        // 🔹 Caso contrário, filtra por tipo geral
        else if (type) {
          q = query(
            colRef,
            where("type", "==", type),
            orderBy("createdAt", "desc")
          );
        } else {
          q = query(colRef, orderBy("createdAt", "desc"));
        }

        const snap = await getDocs(q);
        const list: FirestoreDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as any),
        }));
        setDocs(list);
      } catch (e) {
        console.error("[DocumentList] fetchDocs error:", e);
        setDocs([]);
      }
    };

    fetchDocs();
  }, [tab, type, isMyReports]);

  // === 🔹 Filtro por nome e tipo (apenas em Minhas Ocorrências)
  const filtered = useMemo(() => {
    let base = docs.filter((d) =>
      (d.ownerName || "").toLowerCase().includes(queryText.toLowerCase())
    );

    if (isMyReports) {
      base = base.filter((d) => {
        const matchType =
          selectedType === "Todos" ||
          (selectedType === "Bilhete de Identidade" && d.type === "BI") ||
          (selectedType === "Carta de Condução" && d.type === "CARTA_CONDUCAO") ||
          (selectedType === "Cartão Bancário" && d.type === "CARTAO_BANCARIO");
        return matchType;
      });
    }
    return base;
  }, [docs, queryText, selectedType, isMyReports]);

  const title = isMyReports
    ? "Minhas Ocorrências"
    : type === "CARTA_CONDUCAO"
    ? "Carta de Condução"
    : type === "CARTAO_BANCARIO"
    ? "Cartão Bancário"
    : "Bilhete de Identidade";

  const maskName = (name?: string) => {
    if (!name) return "";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]} ${parts[1]}`;
    return `${parts[0]} **** ${parts[parts.length - 1]}`;
  };

  const StatusBadge = ({ status }: { status: string }) => (
    <View
      style={[
        styles.badgeBox,
        {
          backgroundColor:
            status === "PERDIDO"
              ? "#F44336"
              : status === "ENCONTRADO"
              ? "#2ECC71"
              : "#0A57CC",
        },
      ]}
    >
      <Text style={styles.badgeText}>{status}</Text>
    </View>
  );

  // ✅ Corrigido: agora envia o parâmetro fromMyReports
  const handleOpenDetails = (item: FirestoreDoc) => {
    if (tab === "DEVOLVIDO") {
      navigation.navigate("DocumentReturnedDetails", {
        doc: item,
        fromMyReports: isMyReports,
      });
    } else {
      navigation.navigate("DocumentDetails", {
        doc: item,
        fromMyReports: isMyReports,
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(["PERDIDO", "ENCONTRADO", "DEVOLVIDO"] as const).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTab(t)}
            style={[styles.tab, tab === t && styles.tabActive]}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === "PERDIDO"
                ? "Perdidos"
                : t === "ENCONTRADO"
                ? "Encontrados"
                : "Devolvidos"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Pesquisa e filtro */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#9AA0A6" />
          <TextInput
            placeholder="Pesquisar..."
            placeholderTextColor="#9AA0A6"
            style={styles.searchInput}
            value={queryText}
            onChangeText={setQueryText}
          />
        </View>

        {isMyReports && (
          <TouchableOpacity
            onPress={() => {
              LayoutAnimation.easeInEaseOut();
              setShowFilters((v) => !v);
            }}
            style={styles.filterButton}
          >
            <Ionicons
              name={showFilters ? "filter-circle" : "filter-outline"}
              size={22}
              color={kPrimary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Chips de filtros */}
      {isMyReports && showFilters && (
        <View style={styles.filterChips}>
          {["Todos", "Bilhete de Identidade", "Carta de Condução", "Cartão Bancário"].map(
            (f) => (
              <TouchableOpacity
                key={f}
                style={[styles.chip, selectedType === f && styles.chipActive]}
                onPress={() => setSelectedType(f)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedType === f && styles.chipTextActive,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>
      )}

      {/* Lista */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => handleOpenDetails(item)}
          >
            <View style={styles.itemIcon}>
              <Ionicons name="document-text-outline" size={26} color={kPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.itemHeaderRow}>
                <Text style={styles.itemTitle}>
                  {item.type === "CARTA_CONDUCAO"
                    ? "Carta de Condução"
                    : item.type === "CARTAO_BANCARIO"
                    ? "Cartão Bancário"
                    : "Bilhete de Identidade"}
                </Text>
                <StatusBadge status={item.status} />
              </View>
              <Text style={styles.itemMasked}>{maskName(item.ownerName)}</Text>
              <Text style={styles.itemDate}>
                {tab === "DEVOLVIDO" ? "Devolvido em " : "Reportado em "}
                {item.createdAt?.toDate
                  ? new Date(item.createdAt.toDate()).toLocaleDateString("pt-PT")
                  : "—"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#A3A8AE" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {tab === "DEVOLVIDO"
              ? "Nenhum documento devolvido encontrado."
              : "Nenhum documento encontrado."}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", paddingHorizontal: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: "600", color: "#111" },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#EEF1F4",
    borderRadius: 14,
    padding: 4,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: { color: "#6B7280", fontWeight: "600", fontSize: 14 },
  tabTextActive: { color: kPrimary, fontWeight: "700" },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    marginLeft: 6,
    fontSize: 14,
    color: "#111",
  },
  filterButton: {
    backgroundColor: "#E8F0FF",
    borderRadius: 10,
    padding: 8,
  },
  filterChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    marginBottom: 6,
    gap: 6,
  },
  chip: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFF",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipActive: {
    backgroundColor: "#E8F0FF",
    borderColor: kPrimary,
  },
  chipText: { color: "#555", fontSize: 13 },
  chipTextActive: { color: kPrimary, fontWeight: "700" },
  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#E8F0FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  itemHeaderRow: { flexDirection: "row", alignItems: "center", marginBottom: 3 },
  itemTitle: { flex: 1, fontWeight: "700", color: "#111827", fontSize: 14 },
  itemMasked: { color: "#6B7280", fontSize: 12, marginTop: 2 },
  itemDate: { color: "#9AA0A6", fontSize: 12, marginTop: 1 },
  badgeBox: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: { color: "#FFF", fontSize: 11, fontWeight: "700" },
  empty: { textAlign: "center", color: "#777", marginTop: 24, fontSize: 13 },
});
