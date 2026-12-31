import { router } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  Image,
  Modal,
  TextInput,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect, useCallback } from "react";
import { API_URL } from "@/constants/api";
import * as ImagePicker from "expo-image-picker";
import { CloseButton } from "../components/close-btn";
import HistoryModal from "./activities/HistoryModal";
import NotificationsModal from "./activities/NotificationsModal";

type Props = {
  visible: boolean;
  setVisible: (v: boolean) => void;
};

export function ProfilesModal({ visible, setVisible }: Props) {
  const { user, logout, token, updateUser } = useAuth();
  const userInitial = user?.name?.[0]?.toUpperCase() || "";

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const [nameModal, setNameModal] = useState(false);
  const [passwordModal, setPasswordModal] = useState(false);
  const [avatarModal, setAvatarModal] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [notificationsModal, setNotificationsModal] = useState(false);

  const [newName, setNewName] = useState("");

  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [avatar, setAvatar] = useState<string | null>(null);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Вихід з акаунта
  const handleLogout = async () => {
    await logout();
    setVisible(false);
    router.replace("/");
  };

  // Вибір аватара

  // Вибір аватара
  const pickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Потрібен доступ до галереї");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      const image = result.assets[0].uri;
      setAvatar(image);
    }
  };

  // Завантаження аватара на сервер
  const uploadAvatar = async () => {
    if (!avatar || !token) return;

    try {
      setUploadingAvatar(true);

      const filename = avatar.split("/").pop() || "avatar.jpg";
      const extension = filename.split(".").pop()?.toLowerCase();

      const mimeType =
        extension === "png"
          ? "image/png"
          : extension === "webp"
          ? "image/webp"
          : "image/jpeg";

      const formData = new FormData();

      formData.append("avatar", {
        uri: avatar,
        name: filename,
        type: mimeType,
      } as any);

      const res = await fetch(`${API_URL}/api/users/change-avatar`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Не вдалося змінити аватар");
      }

      // Оновлюємо аватар у глобальному контексті
      const updatedUser = data.user ?? data;

      if (updatedUser.avatar) {
        updateUser({
          avatar: updatedUser.avatar,
        });
      } else {
        throw new Error("Сервер не повернув адресу нового аватара");
      }

      setAvatar(null);
      setAvatarModal(false);

      alert("Аватар успішно змінено");
    } catch (error) {
      console.log("AVATAR UPLOAD ERROR:", error);

      alert(
        error instanceof Error ? error.message : "Помилка завантаження аватара",
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Зміна імені
  const changeName = async () => {
    const res = await fetch(`${API_URL}/api/auth/change-name`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: newName,
      }),
    });

    await res.json();

    if (res.ok) {
      setNameModal(false);
      alert("Ім'я змінено");
    }
  };

  const [unreadCount, setUnreadCount] = useState(0);

  // Отримання кількості непрочитаних сповіщень
  const fetchUnreadCount = useCallback(async () => {
    if (!token) {
      setUnreadCount(0);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/notifications/unread-count`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Помилка отримання сповіщень");
      }

      setUnreadCount(Number(data.unreadCount) || 0);
    } catch (error) {
      console.log("UNREAD NOTIFICATIONS ERROR:", error);
    }
  }, [token]);

  // Оновлення лічильника при відкритті профілю
  useEffect(() => {
    if (visible) {
      fetchUnreadCount();
    }
  }, [visible, fetchUnreadCount]);

  // Зміна пароля
  const changePassword = async () => {
    const res = await fetch(`${API_URL}/api/auth/change-password`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        password,
        newPassword,
      }),
    });

    await res.json();

    if (res.ok) {
      setPasswordModal(false);
      alert("Пароль змінено");
    }
  };

  return (
    <>
      {/* Основна модалка профілю */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        supportedOrientations={["portrait", "landscape"]}
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setVisible(false)}
        >
          <View
            style={[
              styles.modalContent,
              isLandscape && styles.modalContentLandscape,
            ]}
          >
            <CloseButton onPress={() => setVisible(false)} />

            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarBig} />
            ) : (
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarLetter}>{userInitial}</Text>
              </View>
            )}

            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>

            <Pressable
              style={styles.optionBtn}
              onPress={() => setNameModal(true)}
            >
              <Text style={styles.optionText}>Змінити імʼя</Text>
            </Pressable>

            <Pressable
              style={styles.optionBtn}
              onPress={() => setPasswordModal(true)}
            >
              <Text style={styles.optionText}>Змінити пароль</Text>
            </Pressable>

            <Pressable
              style={styles.optionBtn}
              onPress={() => setAvatarModal(true)}
            >
              <Text style={styles.optionText}>Змінити аватар</Text>
            </Pressable>

            <Pressable
              style={styles.optionBtn}
              onPress={() => {
                setVisible(false);
                router.push("/my-places");
              }}
            >
              <Text style={styles.optionText}>Мої місця</Text>
            </Pressable>

            <Pressable
              style={styles.optionBtn}
              onPress={() => {
                setVisible(false);
                router.push("/favorites");
              }}
            >
              <Text style={styles.optionText}>Обрані місця</Text>
            </Pressable>

            <Pressable
              style={styles.optionBtn}
              onPress={() => {
                setVisible(false);
                setHistoryModal(true);
              }}
            >
              <Text style={styles.optionText}>Історія активності</Text>
            </Pressable>

            <Pressable
              style={[styles.optionBtn, styles.notificationOptionBtn]}
              onPress={() => {
                fetchUnreadCount();
                setVisible(false);
                setNotificationsModal(true);
              }}
            >
              <Text style={styles.optionText}>Сповіщення</Text>

              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Text>
                </View>
              )}
            </Pressable>

            <Pressable style={styles.button} onPress={handleLogout}>
              <Text style={styles.textBtn}>Вийти</Text>
            </Pressable>
          </View>
        </Pressable>

        {/* Модалка встановлення та зміни аватара */}
        <Modal
          visible={avatarModal}
          transparent
          animationType="slide"
          supportedOrientations={["portrait", "landscape"]}
          onRequestClose={() => {
            if (!uploadingAvatar) {
              setAvatarModal(false);
              setAvatar(null);
            }
          }}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                isLandscape && styles.modalContentLandscape,
              ]}
            >
              <CloseButton
                onPress={() => {
                  if (!uploadingAvatar) {
                    setAvatarModal(false);
                    setAvatar(null);
                  }
                }}
              />

              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatarBig} />
              ) : user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarBig} />
              ) : (
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarLetter}>{userInitial}</Text>
                </View>
              )}

              <Pressable
                style={styles.button}
                onPress={pickAvatar}
                disabled={uploadingAvatar}
              >
                <Text style={styles.textBtn}>Вибрати фото</Text>
              </Pressable>

              {avatar && (
                <Pressable
                  style={[styles.button, uploadingAvatar && { opacity: 0.6 }]}
                  onPress={uploadAvatar}
                  disabled={uploadingAvatar}
                >
                  {uploadingAvatar ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.textBtn}>Зберегти аватар</Text>
                  )}
                </Pressable>
              )}
            </View>
          </View>
        </Modal>

        {/* Модалка зміни імені */}
        <Modal
          visible={nameModal}
          transparent
          animationType="slide"
          supportedOrientations={["portrait", "landscape"]}
          onRequestClose={() => setNameModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                isLandscape && styles.modalContentLandscape,
              ]}
            >
              <CloseButton onPress={() => setNameModal(false)} />

              <View style={styles.blockContent}>
                <TextInput
                  placeholder="Нове імʼя"
                  style={styles.input}
                  value={newName}
                  onChangeText={setNewName}
                />
              </View>

              <Pressable style={styles.button} onPress={changeName}>
                <Text style={styles.textBtn}>Змінити імʼя</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Модалка зміни пароля */}
        <Modal
          visible={passwordModal}
          transparent
          animationType="slide"
          supportedOrientations={["portrait", "landscape"]}
          onRequestClose={() => setPasswordModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                isLandscape && styles.modalContentLandscape,
              ]}
            >
              <CloseButton onPress={() => setPasswordModal(false)} />

              <View style={styles.blockContent}>
                <TextInput
                  style={[styles.optionText, styles.input]}
                  placeholder="Поточний пароль"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />

                <TextInput
                  style={[styles.optionText, styles.input]}
                  placeholder="Новий пароль"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
              </View>

              <Pressable style={styles.button} onPress={changePassword}>
                <Text style={styles.textBtn}>Змінити пароль</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </Modal>
      <HistoryModal
        visible={historyModal}
        onClose={() => setHistoryModal(false)}
      />
      <NotificationsModal
        visible={notificationsModal}
        onClose={() => {
          setNotificationsModal(false);
          fetchUnreadCount();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000090",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
    gap: 10,
  },

  blockContent: {
    width: "100%",
    gap: 20,
    marginTop: 30,
  },

  modalContentLandscape: {
    width: "40%",
    padding: 15,
    borderRadius: 25,
  },

  avatarBig: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },

  name: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 20,
    fontWeight: "600",
  },

  email: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 16,
    color: "#666",
  },

  button: {
    marginTop: 10,
    backgroundColor: "#9370db",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },

  textBtn: {
    fontFamily: "Ukrainian-Regular",
    color: "#fff",
    fontSize: 16,
  },

  optionBtn: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    width: "100%",
    alignItems: "center",
  },

  optionText: {
    fontFamily: "Ukrainian-Regular",
    fontSize: 16,
  },

  input: {
    fontFamily: "Ukrainian-Regular",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 20,
    width: "100%",
  },

  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#007bff",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarLetter: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
  },

  editModalContent: {
    width: "95%",
    maxHeight: "90%",
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    overflow: "hidden",
  },

  notificationOptionBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },

  notificationBadge: {
    minWidth: 21,
    height: 21,
    paddingHorizontal: 6,
    borderRadius: 50,
    backgroundColor: "#d6aa32",
    justifyContent: "center",
    alignItems: "center",
  },

  notificationBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Ukrainian-Regular",
  },
});
