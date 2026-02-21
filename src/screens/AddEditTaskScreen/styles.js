import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F6F7FB',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#0D1320',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    marginBottom: 14,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: '#151A2D',
  },
  subHeading: {
    marginTop: 4,
    marginBottom: 16,
    color: '#6C7286',
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#38405A',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D7DBE8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
    backgroundColor: '#FCFCFE',
    color: '#1C2237',
  },
  inputError: {
    borderColor: '#D92D20',
  },
  counterText: {
    marginTop: -8,
    marginBottom: 6,
    color: '#7A8092',
    fontSize: 11,
    textAlign: 'right',
  },
  errorText: {
    marginTop: -8,
    marginBottom: 10,
    color: '#D92D20',
    fontSize: 12,
    fontWeight: '600',
  },
  textarea: {
    height: 120,
    maxHeight: 120,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#151A2D',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});

export default styles;
