import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  Button,
  Appbar,
  FAB,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const AdminDashboard = ({ navigation }) => {
  const [clubs, setClubs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    try {
      const response = await api.get('/clubs');
      setClubs(response.data);
    } catch (error) {
      console.error('Error fetching clubs:', error);
      Alert.alert('Error', 'Failed to fetch clubs');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchClubs();
    setRefreshing(false);
  };

  const handleDeleteClub = (clubId, clubName) => {
    Alert.alert(
      'Delete Club',
      `Are you sure you want to delete "${clubName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteClub(clubId)
        }
      ]
    );
  };

  const deleteClub = async (clubId) => {
    try {
      await api.delete(`/clubs/${clubId}`);
      setClubs(clubs.filter(club => club._id !== clubId));
      Alert.alert('Success', 'Club deleted successfully');
    } catch (error) {
      console.error('Error deleting club:', error);
      Alert.alert('Error', 'Failed to delete club');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout }
      ]
    );
  };

  const renderClubCard = ({ item }) => (
    <Card style={styles.clubCard} elevation={2}>
      <Card.Content>
        <View style={styles.clubHeader}>
          <View style={styles.clubInfo}>
            <Title style={styles.clubName} numberOfLines={2}>
              {item.name}
            </Title>
            <Paragraph style={styles.clubDescription} numberOfLines={2}>
              {item.description}
            </Paragraph>
            <View style={styles.clubStats}>
              <Text style={styles.statText}>
                {item.members?.length || 0} Members
              </Text>
              <Text style={styles.statText}>
                {item.events?.length || 0} Events
              </Text>
            </View>
          </View>
          <View style={styles.clubActions}>
            <IconButton
              icon="pencil"
              size={20}
              onPress={() => navigation.navigate('EditClub', { club: item })}
            />
            <IconButton
              icon="delete"
              size={20}
              iconColor="#d32f2f"
              onPress={() => handleDeleteClub(item._id, item.name)}
            />
          </View>
        </View>
      </Card.Content>
      <Card.Actions style={styles.cardActions}>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('ClubDetail', { club: item })}
          compact
        >
          View Details
        </Button>
        <Button
          mode="contained"
          onPress={() => navigation.navigate('CreateEvent', { clubId: item._id, clubName: item.name })}
          compact
        >
          Add Event
        </Button>
      </Card.Actions>
    </Card>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Admin Dashboard" />
        <Appbar.Action icon="logout" onPress={handleLogout} />
      </Appbar.Header>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.welcomeText}>Welcome, {user?.name}!</Text>
          <Text style={styles.subtitle}>Manage clubs and events</Text>
        </View>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>{clubs.length}</Text>
              <Text style={styles.statLabel}>Total Clubs</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>
                {clubs.reduce((total, club) => total + (club.members?.length || 0), 0)}
              </Text>
              <Text style={styles.statLabel}>Total Members</Text>
            </Card.Content>
          </Card>
        </View>

        <FlatList
          data={clubs}
          renderItem={renderClubCard}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No clubs created yet</Text>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('CreateClub')}
                style={styles.createButton}
              >
                Create Your First Club
              </Button>
            </View>
          }
        />
      </View>

      <FAB
        style={styles.fab}
        icon="plus"
        label="Create Club"
        onPress={() => navigation.navigate('CreateClub')}
      />
    </View>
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
  header: {
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
    padding: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 80,
  },
  clubCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  clubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  clubInfo: {
    flex: 1,
    marginRight: 8,
  },
  clubName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333',
  },
  clubDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  clubStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  clubActions: {
    flexDirection: 'row',
  },
  cardActions: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#1976d2',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  createButton: {
    marginTop: 10,
  },
});

export default AdminDashboard;
