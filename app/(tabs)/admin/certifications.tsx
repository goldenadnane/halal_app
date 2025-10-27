import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
  TextInput,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ShieldCheck,
  X,
  Check,
  XCircle,
  AlertCircle,
  Calendar,
  FileText,
  Store,
} from 'lucide-react-native';
import { COLORS } from '../../../src/utils/constants';
import {
  getCertifications,
  reviewCertification,
  deleteCertification,
} from '../../../src/api/certifications';
import { updateRestaurant } from '../../../src/api/restaurants';
import { Certification, CertificationStatus } from '../../../src/utils/types';
import { useAuthStore } from '../../../src/store/authStore';

interface ReviewModalProps {
  visible: boolean;
  certification: Certification | null;
  onClose: () => void;
  onApprove: (notes?: string) => void;
  onReject: (notes: string) => void;
  isSubmitting: boolean;
}

function ReviewModal({
  visible,
  certification,
  onClose,
  onApprove,
  onReject,
  isSubmitting,
}: ReviewModalProps) {
  const [notes, setNotes] = useState('');
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);

  if (!certification) return null;

  const handleSubmit = () => {
    if (action === 'approve') {
      onApprove(notes || undefined);
    } else if (action === 'reject') {
      if (!notes.trim()) {
        Alert.alert('Error', 'Please provide a reason for rejection');
        return;
      }
      onReject(notes);
    }
    setNotes('');
    setAction(null);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Review Certification</Text>
            <TouchableOpacity onPress={onClose} disabled={isSubmitting}>
              <X size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>Restaurant</Text>
              <Text style={styles.certValue}>{certification.restaurantName}</Text>
            </View>

            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>Document Type</Text>
              <Text style={styles.certValue}>{certification.documentType}</Text>
            </View>

            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>Issued By</Text>
              <Text style={styles.certValue}>{certification.issuedBy}</Text>
            </View>

            <View style={styles.certRow}>
              <View style={[styles.certInfo, styles.certHalf]}>
                <Text style={styles.certLabel}>Issued Date</Text>
                <Text style={styles.certValue}>
                  {new Date(certification.issuedDate).toLocaleDateString()}
                </Text>
              </View>
              <View style={[styles.certInfo, styles.certHalf]}>
                <Text style={styles.certLabel}>Expiry Date</Text>
                <Text style={styles.certValue}>
                  {new Date(certification.expiryDate).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <View style={styles.certInfo}>
              <Text style={styles.certLabel}>Document</Text>
              <Image
                source={{ uri: certification.documentUrl }}
                style={styles.documentImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Review Notes (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add notes about this review..."
                multiline
                numberOfLines={4}
                editable={!isSubmitting}
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[
                styles.button,
                styles.buttonReject,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={() => {
                setAction('reject');
                handleSubmit();
              }}
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <XCircle size={20} color={COLORS.white} />
              <Text style={styles.buttonRejectText}>
                {isSubmitting && action === 'reject' ? 'Rejecting...' : 'Reject'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.buttonApprove,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={() => {
                setAction('approve');
                handleSubmit();
              }}
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <Check size={20} color={COLORS.white} />
              <Text style={styles.buttonApproveText}>
                {isSubmitting && action === 'approve' ? 'Approving...' : 'Approve'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function AdminCertificationsScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState<CertificationStatus | 'all'>('all');

  const certificationsQuery = useQuery({
    queryKey: ['certifications'],
    queryFn: getCertifications,
  });

  const reviewMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      notes,
    }: {
      id: string;
      status: 'approved' | 'rejected';
      notes?: string;
    }) => {
      const cert = await reviewCertification(id, status, user?.id || 'admin', notes);
      if (cert && status === 'approved') {
        await updateRestaurant(cert.restaurantId, { halalCertified: true });
      }
      return cert;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['certifications'] });
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
      setIsReviewModalVisible(false);
      setSelectedCert(null);
      Alert.alert(
        'Success',
        `Certification ${variables.status === 'approved' ? 'approved' : 'rejected'} successfully`
      );
    },
    onError: () => {
      Alert.alert('Error', 'Failed to review certification');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCertification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certifications'] });
      Alert.alert('Success', 'Certification deleted successfully');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to delete certification');
    },
  });

  const certifications = certificationsQuery.data || [];
  const filteredCertifications =
    filterStatus === 'all'
      ? certifications
      : certifications.filter(c => c.status === filterStatus);

  const pendingCount = certifications.filter(c => c.status === 'pending').length;
  const approvedCount = certifications.filter(c => c.status === 'approved').length;
  const rejectedCount = certifications.filter(c => c.status === 'rejected').length;

  const handleReview = (cert: Certification) => {
    setSelectedCert(cert);
    setIsReviewModalVisible(true);
  };

  const handleApprove = (notes?: string) => {
    if (selectedCert) {
      reviewMutation.mutate({
        id: selectedCert.id,
        status: 'approved',
        notes,
      });
    }
  };

  const handleReject = (notes: string) => {
    if (selectedCert) {
      reviewMutation.mutate({
        id: selectedCert.id,
        status: 'rejected',
        notes,
      });
    }
  };

  const handleDelete = (cert: Certification) => {
    Alert.alert(
      'Delete Certification',
      `Are you sure you want to delete this certification for "${cert.restaurantName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(cert.id),
        },
      ]
    );
  };

  const getStatusColor = (status: CertificationStatus) => {
    switch (status) {
      case 'approved':
        return COLORS.success;
      case 'rejected':
        return COLORS.danger;
      case 'pending':
        return COLORS.warning;
      default:
        return COLORS.gray;
    }
  };

  const getStatusIcon = (status: CertificationStatus) => {
    switch (status) {
      case 'approved':
        return <Check size={16} color={COLORS.white} />;
      case 'rejected':
        return <XCircle size={16} color={COLORS.white} />;
      case 'pending':
        return <AlertCircle size={16} color={COLORS.white} />;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Certifications</Text>
        <Text style={styles.headerSubtitle}>Review halal certifications</Text>
      </View>

      <View style={styles.statsBar}>
        <TouchableOpacity
          style={[styles.statChip, filterStatus === 'all' && styles.statChipActive]}
          onPress={() => setFilterStatus('all')}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.statChipText,
              filterStatus === 'all' && styles.statChipTextActive,
            ]}
          >
            All ({certifications.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.statChip,
            filterStatus === 'pending' && styles.statChipActive,
            { borderColor: COLORS.warning },
          ]}
          onPress={() => setFilterStatus('pending')}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.statChipText,
              filterStatus === 'pending' && styles.statChipTextActive,
            ]}
          >
            Pending ({pendingCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.statChip,
            filterStatus === 'approved' && styles.statChipActive,
            { borderColor: COLORS.success },
          ]}
          onPress={() => setFilterStatus('approved')}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.statChipText,
              filterStatus === 'approved' && styles.statChipTextActive,
            ]}
          >
            Approved ({approvedCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.statChip,
            filterStatus === 'rejected' && styles.statChipActive,
            { borderColor: COLORS.danger },
          ]}
          onPress={() => setFilterStatus('rejected')}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.statChipText,
              filterStatus === 'rejected' && styles.statChipTextActive,
            ]}
          >
            Rejected ({rejectedCount})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={certificationsQuery.isRefetching}
            onRefresh={() => certificationsQuery.refetch()}
          />
        }
      >
        {filteredCertifications.length === 0 ? (
          <View style={styles.emptyState}>
            <ShieldCheck size={64} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>No certifications found</Text>
          </View>
        ) : (
          filteredCertifications.map(cert => (
            <View key={cert.id} style={styles.certCard}>
              <View style={styles.certCardHeader}>
                <View style={styles.certCardInfo}>
                  <View style={styles.certCardTitle}>
                    <Store size={18} color={COLORS.primary} />
                    <Text style={styles.certCardName}>{cert.restaurantName}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(cert.status) },
                    ]}
                  >
                    {getStatusIcon(cert.status)}
                    <Text style={styles.statusBadgeText}>{cert.status.toUpperCase()}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.certCardBody}>
                <View style={styles.certDetail}>
                  <FileText size={16} color={COLORS.gray} />
                  <Text style={styles.certDetailText}>{cert.documentType}</Text>
                </View>

                <View style={styles.certDetail}>
                  <ShieldCheck size={16} color={COLORS.gray} />
                  <Text style={styles.certDetailText}>Issued by {cert.issuedBy}</Text>
                </View>

                <View style={styles.certRow}>
                  <View style={styles.certDetail}>
                    <Calendar size={16} color={COLORS.gray} />
                    <Text style={styles.certDetailText}>
                      {new Date(cert.issuedDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.certDetail}>
                    <Calendar size={16} color={COLORS.gray} />
                    <Text style={styles.certDetailText}>
                      Exp: {new Date(cert.expiryDate).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                {cert.reviewedAt && cert.reviewedBy && (
                  <View style={styles.reviewInfo}>
                    <Text style={styles.reviewInfoText}>
                      Reviewed {new Date(cert.reviewedAt).toLocaleDateString()}
                    </Text>
                    {cert.reviewNotes && (
                      <Text style={styles.reviewNotes}>Note: {cert.reviewNotes}</Text>
                    )}
                  </View>
                )}
              </View>

              <View style={styles.certCardActions}>
                {cert.status === 'pending' && (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.actionButtonPrimary]}
                    onPress={() => handleReview(cert)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.actionButtonText}>Review</Text>
                  </TouchableOpacity>
                )}
                {cert.status !== 'pending' && (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.actionButtonOutline]}
                    onPress={() => handleDelete(cert)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.actionButtonOutlineText}>Delete</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <ReviewModal
        visible={isReviewModalVisible}
        certification={selectedCert}
        onClose={() => {
          setIsReviewModalVisible(false);
          setSelectedCert(null);
        }}
        onApprove={handleApprove}
        onReject={handleReject}
        isSubmitting={reviewMutation.isPending}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  statsBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  statChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  statChipText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: COLORS.text,
  },
  statChipTextActive: {
    color: COLORS.white,
  },
  content: {
    flex: 1,
    paddingTop: 12,
  },
  certCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  certCardHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  certCardInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  certCardTitle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  certCardName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: COLORS.white,
  },
  certCardBody: {
    padding: 16,
  },
  certDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  certRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  certDetailText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  reviewInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  reviewInfoText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  reviewNotes: {
    fontSize: 13,
    color: COLORS.text,
    fontStyle: 'italic' as const,
  },
  certCardActions: {
    flexDirection: 'row',
    gap: 8,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonPrimary: {
    backgroundColor: COLORS.primary,
  },
  actionButtonOutline: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.white,
  },
  actionButtonOutlineText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.danger,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingTop: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  modalScroll: {
    maxHeight: 500,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  certInfo: {
    marginBottom: 16,
  },
  certHalf: {
    flex: 1,
  },
  certLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  certValue: {
    fontSize: 16,
    color: COLORS.text,
  },
  documentImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginTop: 8,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  buttonApprove: {
    backgroundColor: COLORS.success,
  },
  buttonReject: {
    backgroundColor: COLORS.danger,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonApproveText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  buttonRejectText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
