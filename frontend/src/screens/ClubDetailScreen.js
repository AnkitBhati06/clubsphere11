import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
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
  SegmentedButtons,
  ActivityIndicator,
  List,
  Avatar,
} from 'react-native-paper';
import api from '../services/api';

const ClubDetailScreen = ({ navigation, route }) => {
  const { club: initialClub } = route.params;
  const [club, setClub] = useState(initialClub);
  const [viewMode, setViewMode] = useState('info');
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchClubDetails();
  }, []);

  const fetchClubDetails = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(`/clubs/${club._id}`);
      setClub(response.data);
    } catch (error) {
      console.error('Error fetching club details:', error);
      Alert.alert('Error', 'Failed to fetch club details');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchClubDetails();
    setRefreshing(false);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderInfoView = () => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.clubHeader}>
          <Image
            source={{ uri: club.logo_url }}
            style={styles.clubLogo}
            defaultSource={{ uri: 'https://via.placeholder.com/150x150?text=Club+Logo' }}
          />
          <View style={styles.clubTitleContainer}>
            <Title style={styles.clubTitle}>{club.name}</Title>
          </View>
        </View>
        
        <Paragraph style={styles.description}>
          {club.description}
        </Paragraph>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{club.members?.length || 0}</Text>
            <Text style={styles.statLabel}>Members</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{club.events?.length || 0}</Text>
            <Text style={styles.statLabel}>Events</Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  const renderMembersView = () => (
    <Card style={styles.card}>
      <Card.Content>
        <Title style={styles.sectionTitle}>Members ({club.members?.length || 0})</Title>
        {club.members && club.members.length > 0 ? (
          club.members.map((member, index) => (
            <List.Item
              key={member._id || index}
              title={member.name}
              description={member.email}
              left={(props) => (
                <Avatar.Text
                  {...props}
                  size={40}
                  label={member.name.charAt(0).toUpperCase()}
                />
              )}
              style={styles.memberItem}
            />
          ))
        ) : (
          <Text style={styles.emptyText}>No members found</Text>
        )}
      </Card.Content>
    </Card>
  );

  const renderEventsView = () => (
    <Card style={styles.card}>
      <Card.Content>
        <Title style={styles.sectionTitle}>Events ({club.events?.length || 0})</Title>
        {club.events && club.events.length > 0 ? (
          club.events.map((event, index) => (
            <Card key={event._id || index} style={styles.eventCard}>
              <Card.Content>
                <Title style={styles.eventTitle}>{event.title}</Title>
                <Paragraph style={styles.eventDescription}>
                  {event.description}
                </Paragraph>
                <View style={styles.eventDetails}>
                  <Text style={styles.eventDate}>
                    📅 {formatDate(event.date)}
                  </Text>
                  <Text style={styles.eventLocation}>
                    📍 {event.location}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          ))
        ) : (
          <Text style={styles.emptyText}>No events found</Text>
        )}
      </Card.Content>
    </Card>
  );

  const renderContent = () => {
    switch (viewMode) {
      case 'members':
        return renderMembersView();
      case 'events':
        return renderEventsView();
      default:
        return renderInfoView();
    }
  };

  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>Loading club details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={club.name} />
      </Appbar.Header>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <SegmentedButtons
          value={viewMode}
          onValueChange={setViewMode}
          buttons={[
            { value: 'info', label: 'Info' },
            { value: 'members', label: 'Members' },
            { value: 'events', label: 'Events' },
          ]}
          style={styles.segmentedButtons}
        />

        {renderContent()}
      </ScrollView>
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
  segmentedButtons: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 12,
    elevation: 2,
  },
  clubHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  clubLogo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  clubTitleContainer: {
    flex: 1,
  },
  clubTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  memberItem: {
    paddingVertical: 8,
  },
  eventCard: {
    marginBottom: 12,
    elevation: 1,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  eventDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  eventDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eventDate: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  eventLocation: {
    fontSize: 12,
    color: '#1976d2',
    fontWeight: '500',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 20,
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
});

export default ClubDetailScreen;
