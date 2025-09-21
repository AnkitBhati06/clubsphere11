import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  Title,
  Paragraph,
  Appbar,
  ActivityIndicator,
} from 'react-native-paper';
import api from '../services/api';

const EditClubScreen = ({ navigation, route }) => {
  const { club } = route.params;
  const [name, setName] = useState(club.name || '');
  const [description, setDescription] = useState(club.description || '');
  const [logoUrl, setLogoUrl] = useState(club.logo_url || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdateClub = async () => {
    if (!name.trim() || !description.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const clubData = {
        name: name.trim(),
        description: description.trim(),
        logo_url: logoUrl.trim() || 'https://via.placeholder.com/150x150?text=Club+Logo'
      };

      const response = await api.put(`/clubs/${club._id}`, clubData);
      
      Alert.alert(
        'Success',
        'Club updated successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      console.error('Error updating club:', error);
      Alert.alert('Error', 'Failed to update club. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Edit Club" />
      </Appbar.Header>

      <ScrollView style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Edit Club Information</Title>
            <Paragraph style={styles.subtitle}>
              Update the club details below
            </Paragraph>

            <TextInput
              label="Club Name *"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
              placeholder="Enter club name"
              maxLength={100}
            />

            <TextInput
              label="Description *"
              value={description}
              onChangeText={setDescription}
              mode="outlined"
              style={styles.input}
              placeholder="Describe your club"
              multiline
              numberOfLines={4}
              maxLength={500}
            />

            <TextInput
              label="Logo URL (Optional)"
              value={logoUrl}
              onChangeText={setLogoUrl}
              mode="outlined"
              style={styles.input}
              placeholder="https://example.com/logo.png"
              keyboardType="url"
              autoCapitalize="none"
            />

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 Tip: You can use any image URL for the club logo. If left empty, a default placeholder will be used.
              </Text>
            </View>

            <Button
              mode="contained"
              onPress={handleUpdateClub}
              style={styles.button}
              loading={isLoading}
              disabled={isLoading || !name.trim() || !description.trim()}
            >
              {isLoading ? 'Updating...' : 'Update Club'}
            </Button>

            <Button
              mode="outlined"
              onPress={() => navigation.goBack()}
              style={styles.cancelButton}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    elevation: 4,
    borderRadius: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1976d2',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  infoBox: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 14,
    color: '#1976d2',
    lineHeight: 20,
  },
  button: {
    marginTop: 8,
    marginBottom: 12,
    paddingVertical: 8,
  },
  cancelButton: {
    paddingVertical: 8,
  },
});

export default EditClubScreen;
