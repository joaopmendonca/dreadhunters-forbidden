import { FaPlus, FaCheckCircle, FaTimesCircle, FaComments } from 'react-icons/fa';
import Button from '../../../shared/components/Button';
import PageHeader from '../../../shared/components/PageHeader';
import TextInput from '../../../shared/components/TextInput';
import styles from '../styles/QuickMessages.module.css';

export default function QuickMessagesHeader({
  totalCount,
  activeCount,
  inactiveCount,
  filterStatus,
  onFilterChange,
  searchText,
  onSearchChange,
  onNew
}) {
  return (
    <PageHeader
      statsCounters={[
        { icon: <FaComments />, value: totalCount, label: 'Total' },
        { icon: <FaCheckCircle />, value: activeCount, label: 'Ativas', variant: 'counterActive' },
        { icon: <FaTimesCircle />, value: inactiveCount, label: 'Inativas', variant: 'counterInactive' }
      ]}
      controls={
        <>
          <Button
            backgroundColor="var(--maroon)"
            textColor="var(--light)"
            hoverColor="var(--gold)"
            onClick={onNew}
            icon={<FaPlus />}
          >
            Nova Mensagem
          </Button>

          <TextInput
            className={styles.searchInput}
            placeholder="🔍 Buscar por texto…"
            value={searchText}
            onChange={e => onSearchChange(e.target.value)}
          />
        </>
      }
      filterTabs={[
        {
          id: 'all',
          icon: <FaComments />,
          label: 'Todas',
          count: totalCount,
          active: filterStatus === 'all',
          onClick: () => onFilterChange('all')
        },
        {
          id: 'active',
          icon: <FaCheckCircle />,
          label: 'Ativas',
          count: activeCount,
          active: filterStatus === 'active',
          onClick: () => onFilterChange('active'),
          variant: 'filterTabGreen'
        },
        {
          id: 'inactive',
          icon: <FaTimesCircle />,
          label: 'Inativas',
          count: inactiveCount,
          active: filterStatus === 'inactive',
          onClick: () => onFilterChange('inactive'),
          variant: 'filterTabRed'
        }
      ]}
    />
  );
}
