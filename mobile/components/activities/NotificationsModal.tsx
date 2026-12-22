import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

type Notification = {
  _id: string;
  type: string;
  title: string;
  message: string;
  placeTitle?: string;
  isRead: boolean;
  createdAt: string;
};

type NotificationResponse = {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  unreadCount: number;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onUnreadCountUpdated?: (count: number) => void;
};

const LIMIT = 20;

const getNotificationIcon = (type: string) => {
  const icons: Record<string, string> = {
    PLACE_PUBLISHED: "📢",
    PLACE_REJECTED: "❌",
    PLACE_CHANGES_PUBLISHED: "📝",
    PLACE_CHANGES_REJECTED: "⚠️",
    FAVORITE_ADD: "❤️",
    FAVORITE_REMOVE: "💔",
    REVIEW_CREATE: "⭐",
  };

  return icons[type] || "🔔";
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

export default function NotificationsModal({
  visible,
  onClose,
  onUnreadCountUpdated,
}: Props) {
  const { token, loading: authLoading } = useAuth();

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [unreadCount, setUnreadCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const requestId = useRef(0);

  const updateUnreadCount = useCallback(
    (count: number) => {
      setUnreadCount(count);
      onUnreadCountUpdated?.(count);
    },
    [onUnreadCountUpdated],
  );

  // Завантаження сповіщень.
  const fetchNotifications = useCallback(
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
          `${API_URL}/api/notifications?page=${page}&limit=${LIMIT}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error("Не вдалося отримати сповіщення");
        }

        const data: NotificationResponse = await response.json();

        if (currentRequestId !== requestId.current) return;

        setNotifications((prev) =>
          append ? [...prev, ...data.notifications] : data.notifications,
        );

        setCurrentPage(data.pagination.page);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);

        updateUnreadCount(data.unreadCount);
      } catch (err) {
        if (currentRequestId !== requestId.current) return;

        console.error("Помилка завантаження сповіщень:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Сталася помилка завантаження сповіщень",
        );
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [token, updateUnreadCount],
  );

  // Завантаження при відкритті модалки.
  useEffect(() => {
    if (!visible || authLoading) return;

    if (!token) {
      setNotifications([]);
      updateUnreadCount(0);
      setLoading(false);
      return;
    }

    setNotifications([]);
    setCurrentPage(1);
    setTotalPages(1);
    setTotal(0);
    setError(null);

    fetchNotifications(1);

    return () => {
      requestId.current += 1;
    };
  }, [visible, token, authLoading, fetchNotifications, updateUnreadCount]);

  // Оновлення списку.
  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotifications(1);
  };

  // Завантаження наступної сторінки.
  const loadMore = () => {
    if (loadingMore || loading || currentPage >= totalPages) {
      return;
    }

    fetchNotifications(currentPage + 1, true);
  };

  // Позначення одного сповіщення прочитаним.
  const markAsRead = async (notification: Notification) => {
    if (notification.isRead || updatingIds.includes(notification._id)) {
      return;
    }

    if (!token) return;

    setUpdatingIds((prev) => [...prev, notification._id]);

    try {
      const response = await fetch(
        `${API_URL}/api/notifications/${notification._id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Не вдалося позначити сповіщення прочитаним");
      }

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === notification._id ? { ...item, isRead: true } : item,
        ),
      );

      updateUnreadCount(Math.max(0, unreadCount - 1));
    } catch (err) {
      console.error("Помилка оновлення сповіщення:", err);

      Alert.alert(
        "Помилка",
        err instanceof Error ? err.message : "Не вдалося оновити сповіщення",
      );
    } finally {
      setUpdatingIds((prev) => prev.filter((id) => id !== notification._id));
    }
  };

  // Позначення всіх сповіщень прочитаними.
  const markAllAsRead = async () => {
    if (!token || unreadCount === 0 || markingAll) return;

    try {
      setMarkingAll(true);

      const response = await fetch(`${API_URL}/api/notifications/read-all`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Не вдалося позначити всі сповіщення прочитаними");
      }

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
        })),
      );

      updateUnreadCount(0);
    } catch (err) {
      console.error("Помилка оновлення сповіщень:", err);

      Alert.alert(
        "Помилка",
        err instanceof Error ? err.message : "Не вдалося оновити сповіщення",
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const renderNotification = ({ item }: { item: Notification }) => {
    const isUpdating = updatingIds.includes(item._id);

    return (
      <Pressable
        style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
        onPress={() => markAsRead(item)}
        disabled={item.isRead || isUpdating}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.notificationIcon}>
            {getNotificationIcon(item.type)}
          </Text>
        </View>

        <View style={styles.notificationContent}>
          {!!item.title && (
            <Text style={styles.notificationTitle}>{item.title}</Text>
          )}

          <Text style={styles.notificationMessage}>{item.message}</Text>

          <Text style={styles.notificationDate}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        {!item.isRead && <View style={styles.unreadIndicator} />}

        {isUpdating && <ActivityIndicator size="small" color="#9370db" />}
      </Pressable>
    );
  };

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

          <Text style={styles.title}>Сповіщення</Text>

          {!loading && !error && (
            <View style={styles.header}>
              <Text style={styles.unreadCount}>Непрочитані: {unreadCount}</Text>

              {unreadCount > 0 && (
                <Pressable onPress={markAllAsRead} disabled={markingAll}>
                  {markingAll ? (
                    <ActivityIndicator color="#9370db" />
                  ) : (
                    <Text style={styles.markAllText}>Всі прочитати</Text>
                  )}
                </Pressable>
              )}
            </View>
          )}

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
                onPress={() => fetchNotifications(1)}
              >
                <Text style={styles.buttonText}>Спробувати ще раз</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <FlatList
                data={notifications}
                keyExtractor={(item) => item._id}
                renderItem={renderNotification}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onEndReached={loadMore}
                onEndReachedThreshold={0.4}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>Сповіщень поки немає.</Text>
                }
                ListFooterComponent={
                  loadingMore ? (
                    <ActivityIndicator color="#9370db" style={styles.footer} />
                  ) : null
                }
              />

              <Text style={styles.totalText}>Усього сповіщень: {total}</Text>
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
    marginBottom: 15,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  unreadCount: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 13,
    color: "#777",
  },

  markAllText: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 13,
    color: "#9370db",
    fontWeight: "600",
  },

  list: {
    flexGrow: 1,
    paddingBottom: 10,
  },

  notificationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    gap: 10,
  },

  unreadCard: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#9370db",
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#eee7fa",
    alignItems: "center",
    justifyContent: "center",
  },

  notificationIcon: {
    fontSize: 21,
  },

  notificationContent: {
    flex: 1,
    gap: 5,
  },

  notificationTitle: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 15,
    fontWeight: "600",
    color: "#222",
  },

  notificationMessage: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 14,
    color: "#333",
  },

  notificationDate: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 12,
    color: "#888",
  },

  unreadIndicator: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#9370db",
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
    paddingVertical: 15,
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
