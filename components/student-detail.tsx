// components/student-detail.tsx

import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useStudents } from "../context/students-context";
import { Student } from "../data/students";
import { showAlert } from "../services/alert";
import { api } from "../services/api";

interface StudentDetailProps {
  student: Student;
}

export default function StudentDetail({ student }: StudentDetailProps) {
  const { dispatch } = useStudents();
  const [isEditing, setIsEditing] = useState(false);
  const [draftBio, setDraftBio] = useState(student.bio);

  const startEdit = () => {
    setDraftBio(student.bio);
    setIsEditing(true);
  };

  const saveBio = async () => {
    try {
      const { data } = await api.patch<Student>(`/students/${student.id}`, {
        bio: draftBio,
      });
      dispatch({
        type: "UPDATE_STUDENT",
        payload: { id: student.id, changes: { bio: data.bio } },
      });
      setIsEditing(false);
    } catch {
      showAlert("Error", "Could not save bio. Is the server running?");
    }
  };

  useEffect(() => {
    api
      .get<Student>(`/students/${student.id}`)
      .then(({ data }) => {
        dispatch({
          type: "UPDATE_STUDENT",
          payload: { id: student.id, changes: data },
        });
      })
      .catch(() => {
        showAlert("Error", "Could not load student details.");
      });
  }, [student.id, dispatch]);

  const removeStudent = async () => {
    try {
      await api.delete(`/students/${student.id}`);
      // Only remove from context after the server confirms
      dispatch({ type: "REMOVE_STUDENT", payload: student.id });
    } catch {
      showAlert("Error", "Could not remove student. Is the server running?");
    }
  };
  const handleRemove = () => {
    const message = `Remove ${student.name} from the directory?`;

    if (Platform.OS === "web") {
      if (window.confirm(message)) {
        removeStudent();
      }
      return;
    }

    Alert.alert("Remove Student", message, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: removeStudent },
    ]);
  };

  return (
    <View style={styles.card}>
      {/* Header row: name + department */}
      <Text style={styles.name}>{student.name}</Text>
      <Text style={styles.department}>{student.department}</Text>
      <Text style={styles.idBadge}>ID: {student.studentId}</Text>

      <View style={styles.divider} />

      {/* Bio */}
      <Text style={styles.sectionLabel}>About</Text>
      {isEditing ? (
        <>
          <TextInput
            style={styles.bioInput}
            value={draftBio}
            onChangeText={setDraftBio}
            multiline
          />
          <View style={styles.editRow}>
            <Pressable style={styles.saveButton} onPress={saveBio}>
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
            <Pressable
              style={styles.cancelButton}
              onPress={() => setIsEditing(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.bio}>{student.bio}</Text>
          <Pressable onPress={startEdit}>
            <Text style={styles.editLink}>Edit bio</Text>
          </Pressable>
        </>
      )}

      {/* Skills */}
      <Text style={styles.sectionLabel}>Skills</Text>
      <View style={styles.skillsRow}>
        {student.skills.map((skill, index) => (
          <View key={index} style={styles.skillBadge}>
            <Text style={styles.skillText}>{skill}</Text>
          </View>
        ))}
      </View>

      {/* Week 5: remove this student from the directory */}
      <Pressable style={styles.removeButton} onPress={handleRemove}>
        <Text style={styles.removeText}>Remove from Directory</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 12,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0D1F4E",
    marginBottom: 2,
  },
  department: {
    fontSize: 13,
    color: "#0D9488",
    marginBottom: 6,
  },
  idBadge: {
    fontSize: 11,
    color: "#0D9488",
    backgroundColor: "#E1F5EE",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  bio: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
    marginBottom: 14,
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillBadge: {
    backgroundColor: "#EFF6FF",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  skillText: {
    fontSize: 12,
    color: "#1D4ED8",
    fontWeight: "500",
  },
  removeButton: {
    marginTop: 16,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  removeText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "600",
  },
  bioInput: {
    fontSize: 13,
    color: "#0D1F4E",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 8,
    padding: 10,
    minHeight: 70,
    textAlignVertical: "top",
    marginBottom: 10,
  },
  editRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  saveButton: {
    backgroundColor: "#0D9488",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#94A3B8",
  },
  cancelText: { color: "#64748B", fontSize: 13, fontWeight: "600" },
  editLink: {
    color: "#0D9488",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 14,
  },
});
