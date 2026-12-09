import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  // Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { API_URL } from "@/constants/api";
import { useAuth } from "@/context/AuthContext";
import { CloseButton } from "../close-btn";

type Activity = {
  _id: string;
  type: string;
  message: string;
  device: string | null;
  createdAt: string;
};

type ActivityResponse = {
  activities: Activity[];
  currentPage: number;
  totalPages: number;
  total: number;
  hasMore: boolean;
};

type Props = {
  visible: boolean;
  onClose: () => void;
};

const LIMIT = 20;

const getActivityIcon = (type: string) => {
  const icons: Record<string, string> = {
    REGISTER: "👤",
    LOGIN: "🔑",
    LOGOUT: "🚪",
    PASSWORD_CHANGE: "🔒",
    NAME_CHANGE: "✏️",
    AVATAR_CHANGE: "🖼️",
    PLACE_CREATE: "📍",
    PLACE_EDIT: "📝",
    PLACE_DELETE: "🗑️",
    PLACE_PUBLISHED: "📢",
    FAVORITE_ADD: "❤️",
    FAVORITE_REMOVE: "💔",
    REVIEW_CREATE: "⭐",
    REVIEW_EDIT: "✏️",
    REVIEW_DELETE: "🗑️",
  };

  return icons[type] || "📋";
};

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

export default function HistoryModal({ visible, onClose }: Props) {
  const { token, loading: authLoading } = useAuth();

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const requestId = useRef(0);

  const fetchActivities = useCallback(
    async (page: number, append = false) => {
      if (!token) return;

      const currentRequestId = ++requestId.current;

      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
          setError(null);
        }

        const response = await fetch(
          `${API_URL}/api/auth/activity?page=${page}&limit=${LIMIT}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Не вдалося отримати історію активності");
        }

        const data: ActivityResponse = await response.json();

        if (currentRequestId !== requestId.current) return;

        setActivities((prev) =>
          append ? [...prev, ...data.activities] : data.activities,
        );

        setCurrentPage(data.currentPage);
        setHasMore(data.hasMore);
        setTotal(data.total);
      } catch (err) {
        if (currentRequestId !== requestId.current) return;

        console.error("Помилка завантаження історії:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Сталася помилка завантаження історії",
        );
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [token],
  );

  // Завантаження історії при відкритті модального вікна.
  useEffect(() => {
    if (!visible || authLoading) return;

    if (!token) {
      setActivities([]);
      setLoading(false);
      return;
    }

    setActivities([]);
    setCurrentPage(1);
    setHasMore(false);
    setTotal(0);
    setIsExpanded(false);

    fetchActivities(1);

    return () => {
      requestId.current += 1;
    };
  }, [visible, token, authLoading, fetchActivities]);

  // Завантаження наступної сторінки.
  const loadMore = () => {
    if (loadingMore || loading || !hasMore) return;

    fetchActivities(currentPage + 1, true);
  };

  // Оновлення історії.
  const handleRefresh = () => {
    setRefreshing(true);
    setIsExpanded(false);
    fetchActivities(1);
  };

  // Повернення до перших 20 записів.
  const collapseHistory = () => {
    setActivities((prev) => prev.slice(0, LIMIT));
    setCurrentPage(1);
    setHasMore(total > LIMIT);
    setIsExpanded(false);
  };

  const renderActivity = ({ item }: { item: Activity }) => (
    <View style={styles.activityCard}>
      <View style={styles.iconContainer}>
        <Text style={styles.activityIcon}>{getActivityIcon(item.type)}</Text>
      </View>

      <View style={styles.activityContent}>
        <Text style={styles.activityMessage}>{item.message}</Text>

        <Text style={styles.activityDate}>{formatDate(item.createdAt)}</Text>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      supportedOrientations={["portrait", "landscape"]}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalContent,
            isLandscape && styles.modalContentLandscape,
          ]}
        >
          <CloseButton onPress={onClose} />

          <Text style={styles.title}>Історія активності</Text>

          {loading || authLoading ? (
            <ActivityIndicator
              size="large"
              color="#9370db"
              style={styles.loader}
            />
          ) : error ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>{error}</Text>

              <Pressable
                style={styles.button}
                onPress={() => fetchActivities(1)}
              >
                <Text style={styles.buttonText}>Спробувати ще раз</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <FlatList
                data={activities}
                keyExtractor={(item) => item._id}
                renderItem={renderActivity}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>
                    Історія активності поки порожня.
                  </Text>
                }
                ListFooterComponent={
                  activities.length > 0 ? (
                    <View style={styles.footer}>
                      {loadingMore ? (
                        <ActivityIndicator color="#9370db" />
                      ) : hasMore && !isExpanded ? (
                        <Pressable style={styles.button} onPress={loadMore}>
                          <Text style={styles.buttonText}>Показати ще</Text>
                        </Pressable>
                      ) : isExpanded ? (
                        <Pressable
                          style={styles.button}
                          onPress={collapseHistory}
                        >
                          <Text style={styles.buttonText}>Згорнути</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ) : null
                }
              />

              <Text style={styles.totalText}>Усього записів: {total}</Text>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000090",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
  },

  modalContent: {
    width: "95%",
    maxHeight: "85%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    overflow: "hidden",
  },

  modalContentLandscape: {
    width: "75%",
    maxHeight: "90%",
    padding: 15,
  },

  title: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 21,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
  },

  list: {
    flexGrow: 1,
    paddingBottom: 10,
  },

  activityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#eee7fa",
    alignItems: "center",
    justifyContent: "center",
  },

  activityIcon: {
    fontSize: 21,
  },

  activityContent: {
    flex: 1,
    gap: 6,
  },

  activityMessage: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 15,
    color: "#222",
  },

  activityDate: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 12,
    color: "#777",
  },

  loader: {
    marginVertical: 40,
  },

  emptyText: {
    textAlign: "center",
    fontFamily: "Ukrainian-Regular",
    fontSize: 15,
    color: "#777",
    marginVertical: 40,
  },

  messageContainer: {
    alignItems: "center",
    paddingVertical: 30,
    gap: 15,
  },

  errorText: {
    fontFamily: "Ukrainian-Regular",
    color: "#d32f2f",
    fontSize: 15,
    textAlign: "center",
  },

  footer: {
    alignItems: "center",
    paddingVertical: 12,
  },

  button: {
    backgroundColor: "#9370db",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
  },

  buttonText: {
    fontFamily: "Ukrainian-Regular",
    color: "#fff",
    fontSize: 15,
  },

  totalText: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 12,
    color: "#888",
    textAlign: "center",
    marginTop: 8,
  },
});
