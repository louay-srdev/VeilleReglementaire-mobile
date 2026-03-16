import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { Domain } from '../src/types/api.types';

interface DomainSelectorProps {
  value: Domain | null;
  onSelect: (domain: Domain | null) => void;
  disabled?: boolean;
}

const DOMAIN_LABELS: Record<Domain, string> = {
  QUALITE: 'Qualité',
  SECURITE: 'Sécurité',
  ENVIRONNEMENT: 'Environnement',
  SST: 'Santé et Sécurité au travail',
};

export default function DomainSelector({ value, onSelect, disabled = false }: DomainSelectorProps) {
  const [modalVisible, setModalVisible] = React.useState(false);

  const getDisplayValue = () => {
    if (!value) return 'Sélectionner un domaine';
    return DOMAIN_LABELS[value];
  };

  const handleSelect = (domain: Domain | null) => {
    onSelect(domain);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.selector, disabled && styles.disabled]}
        onPress={() => !disabled && setModalVisible(true)}
        disabled={disabled}
      >
        <Text style={[styles.selectorText, !value && styles.placeholderText]}>
          {getDisplayValue()}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Domaine d'application</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.optionsList}>
              <TouchableOpacity
                style={styles.option}
                onPress={() => handleSelect(null)}
              >
                <Text style={[styles.optionText, !value && styles.selectedOption]}>
                  Tous les domaines
                </Text>
                {!value && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
              
              {(Object.keys(DOMAIN_LABELS) as Domain[]).map((domain) => (
                <TouchableOpacity
                  key={domain}
                  style={styles.option}
                  onPress={() => handleSelect(domain)}
                >
                  <Text style={[styles.optionText, value === domain && styles.selectedOption]}>
                    {DOMAIN_LABELS[domain]}
                  </Text>
                  {value === domain && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  selector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  disabled: {
    backgroundColor: '#f9fafb',
    opacity: 0.6,
  },
  selectorText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  placeholderText: {
    color: '#9ca3af',
  },
  arrow: {
    fontSize: 12,
    color: '#6b7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '100%',
    maxWidth: 320,
    maxHeight: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  closeButton: {
    fontSize: 18,
    color: '#6b7280',
    fontWeight: '500',
  },
  optionsList: {
    flex: 1,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  optionText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  selectedOption: {
    color: '#2563eb',
    fontWeight: '600',
  },
  checkmark: {
    fontSize: 16,
    color: '#2563eb',
    fontWeight: '600',
  },
});
