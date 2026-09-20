import { useEffect, useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import BaseLayout from '../../../shared/components/BaseLayout';
import Card from '../../../shared/components/Card';
import EmptyState from '../../../shared/components/EmptyState';
import Pagination from '../../../shared/components/Pagination';
import Button from '../../../shared/components/Button';
import useQuickMessages from '../hooks/useQuickMessages';
import QuickMessageCard from './QuickMessageCard';
import QuickMessageModal from './QuickMessageModal';
import QuickMessagesHeader from './QuickMessagesHeader';
import LoadingState from './LoadingState';

const ITEMS_PER_PAGE = 12;

export default function QuickMessagesPage() {
  const {
    quickMessages,
    loading,
    fetchQuickMessages,
    handleDelete,
    handleSave
  } = useQuickMessages();

  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    fetchQuickMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (quickMessage) => {
    setEditing(quickMessage);
    setModalOpen(true);
  };

  const totalCount = quickMessages.length;
  const activeCount = quickMessages.filter(qm => qm.active === true).length;
  const inactiveCount = quickMessages.filter(qm => qm.active === false).length;

  const filtered = quickMessages.filter(qm => {
    const matchText = qm.text?.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus =
      filterStatus === 'all'
      || (filterStatus === 'active' && qm.active === true)
      || (filterStatus === 'inactive' && qm.active === false);

    return matchText && matchStatus;
  });

  const pageCount = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const pageItems = filtered.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE);

  return (
    <BaseLayout title="Mensagens Rápidas">
      <QuickMessagesHeader
        totalCount={totalCount}
        activeCount={activeCount}
        inactiveCount={inactiveCount}
        filterStatus={filterStatus}
        onFilterChange={(status) => {
          setFilterStatus(status);
          setPage(0);
        }}
        searchText={searchText}
        onSearchChange={(value) => {
          setSearchText(value);
          setPage(0);
        }}
        onNew={handleNew}
      />

      {loading ? (
        <LoadingState />
      ) : (
        <>
          {pageItems.length === 0 && searchText === '' ? (
            <EmptyState
              icon="💬"
              title="Nenhuma mensagem rápida encontrada"
              message="Crie uma mensagem rápida para começar"
              action={
                <Button
                  backgroundColor="var(--maroon)"
                  textColor="var(--light)"
                  hoverColor="var(--gold)"
                  icon={<FaPlus />}
                  onClick={handleNew}
                >
                  Criar Mensagem
                </Button>
              }
            />
          ) : pageItems.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="Nenhuma mensagem encontrada"
              message="Tente ajustar sua busca"
            />
          ) : (
            <Card.Grid minWidth="280px">
              {pageItems.map(quickMessage => (
                <QuickMessageCard
                  key={quickMessage._id}
                  quickMessage={quickMessage}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </Card.Grid>
          )}

          <Pagination
            pageCount={pageCount}
            currentPage={page}
            onPageChange={setPage}
          />

          <QuickMessageModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onSave={handleSave}
            initialData={editing || {}}
          />
        </>
      )}
    </BaseLayout>
  );
}
