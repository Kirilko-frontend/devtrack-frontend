import { useEffect, useState } from 'react';

import { type VacancySort, type VacancyStatusFilter } from '@/shared/constants/vacancies';

import type { Vacancy, VacancyFormValues, VacancyStatus } from '@/types/vacancy';
import type { Company } from '@/types/company';

import { companiesService, vacanciesService } from '@/services';

import { Header, VacancyForm } from '@/widgets';
import { Modal, Pagination } from '@/shared/ui';
import { notify, subscribeToCreate, subscribeToSearch } from '@/shared/utils';
import {
  VacancyBoard,
  VacancyFilters,
  VacancyTable,
  type VacancyView,
} from './components';

import { BOARD_LIMIT, PAGE_LIMIT, VIEW_STORAGE_KEY } from './config';

import styles from './styles.module.scss';

// localStorage can be unavailable (private mode, blocked storage) — fall back to the table.
const readView = (): VacancyView => {
  try {
    return localStorage.getItem(VIEW_STORAGE_KEY) === 'board' ? 'board' : 'table';
  } catch {
    return 'table';
  }
};

const saveView = (view: VacancyView) => {
  try {
    localStorage.setItem(VIEW_STORAGE_KEY, view);
  } catch {
    // Not critical: the page just won't remember the chosen view.
  }
};

function VacanciesPage() {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);

  // "+ New" in the top bar and the command palette can open this modal from anywhere.
  useEffect(
    () =>
      subscribeToCreate('vacancy', () => {
        setCreateError('');
        setIsCreateModalOpen(true);
      }),
    []
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VacancyStatusFilter>('ALL');
  const [sort, setSort] = useState<VacancySort>('NEWEST');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [view, setView] = useState<VacancyView>(readView);
  // Bumped to refetch the current list (e.g. after creating a vacancy).
  const [reloadKey, setReloadKey] = useState(0);

  const isBoard = view === 'board';

  useEffect(() => {
    // Ignore responses that arrive after the filters have changed again.
    let isCurrent = true;

    const loadVacancies = async () => {
      try {
        const response = await vacanciesService.getVacancies(
          isBoard
            ? { page: 1, limit: BOARD_LIMIT, search, status: 'ALL', sort }
            : { page, limit: PAGE_LIMIT, search, status: statusFilter, sort }
        );

        if (!isCurrent) {
          return;
        }

        setVacancies(response.data);
        setTotalPages(response.meta.totalPages);
      } catch (error) {
        console.error('Vacancies error:', error);
      }
    };

    void loadVacancies();

    return () => {
      isCurrent = false;
    };
  }, [isBoard, page, search, statusFilter, sort, reloadKey]);

  const handleViewChange = (value: VacancyView) => {
    setView(value);
    saveView(value);
  };

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const response = await companiesService.getCompanies();
        setCompanies(response);
      } catch (error) {
        console.error('Companies error:', error);
      }
    };

    void loadCompanies();
  }, []);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // The command palette can open this page with a search already applied.
  useEffect(
    () =>
      subscribeToSearch('vacancy', (query) => {
        setSearch(query);
        setPage(1);
      }),
    []
  );

  const handleStatusChange = (value: VacancyStatusFilter) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleSortChange = (value: VacancySort) => {
    setSort(value);
    setPage(1);
  };

  const handleSelectVacancy = (vacancy: Vacancy) => {
    setSelectedVacancy(vacancy);
  };

  const handleUpdateVacancy = async (values: VacancyFormValues) => {
    if (!selectedVacancy) {
      return;
    }

    try {
      const updatedVacancy = await vacanciesService.updateVacancy(selectedVacancy.id, {
        title: values.title.trim(),
        description: values.description.trim(),
        url: values.url.trim() || undefined,
        salary: values.salary.trim(),
        companyId: values.companyId!,
        appliedAt: values.appliedAt || undefined,
        status: values.status,
      });

      setVacancies((current) =>
        current.map((vacancy) => (vacancy.id === updatedVacancy.id ? updatedVacancy : vacancy))
      );

      setSelectedVacancy(null);
      notify.updated('Vacancy updated', 'Your vacancy details have been saved.');
    } catch (error) {
      console.error('Update vacancy error:', JSON.stringify(error, null, 2));
      notify.error('Could not update vacancy', 'Please try again.');
    }
  };

  // Optimistic: the card moves right away and goes back if the request fails.
  const handleMoveVacancy = async (vacancy: Vacancy, status: VacancyStatus) => {
    const setStatus = (nextStatus: VacancyStatus) =>
      setVacancies((current) =>
        current.map((item) => (item.id === vacancy.id ? { ...item, status: nextStatus } : item))
      );

    setStatus(status);

    try {
      const updatedVacancy = await vacanciesService.updateVacancy(vacancy.id, { status });

      setVacancies((current) =>
        current.map((item) => (item.id === updatedVacancy.id ? updatedVacancy : item))
      );

      const statusLabel = status.charAt(0) + status.slice(1).toLowerCase();
      notify.updated('Status changed', `${vacancy.title} moved to ${statusLabel}.`);
    } catch (error) {
      console.error('Change vacancy status error:', error);
      setStatus(vacancy.status);
      notify.error('Could not change status', 'The vacancy was moved back. Please try again.');
    }
  };

  const handleDeleteVacancy = async (vacancy: Vacancy) => {
    try {
      await vacanciesService.deleteVacancy(vacancy.id);
      setVacancies((current) => current.filter((item) => item.id !== vacancy.id));

      if (!isBoard && vacancies.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }

      notify.deleted('Vacancy deleted', `${vacancy.title} was removed from your vacancies.`);
    } catch (error) {
      console.error('Delete vacancy error:', error);
      notify.error('Could not delete vacancy', 'Please try again.');
    }
  };

  const handleCreateVacancy = async (values: VacancyFormValues) => {
    setCreateError('');

    try {
      const createdVacancy = await vacanciesService.createVacancy({
        title: values.title.trim(),
        description: values.description.trim() || undefined,
        url: values.url.trim() || undefined,
        salary: values.salary.trim() || undefined,
        companyId: values.companyId!,
        status: values.status,
        appliedAt: values.appliedAt || undefined,
      });

      // Reset filters so the new vacancy is visible, then refetch the list for the current view.
      setSearch('');
      setStatusFilter('ALL');
      setSort('NEWEST');
      setPage(1);
      setReloadKey((current) => current + 1);

      setIsCreateModalOpen(false);
      notify.created('Vacancy created', `${createdVacancy.title} was added to your vacancies.`);
    } catch (error) {
      console.error('Create vacancy error:', error);
      setCreateError('Could not create the vacancy. Please try again.');
      notify.error('Could not create vacancy', 'Please check the form and try again.');
    }
  };

  const handleCreateCompany = async (name: string) => {
    const company = await companiesService.createCompany({
      name,
    });

    setCompanies((current) => [...current, company]);
    notify.created('Company created', `${company.name} is ready to use for this vacancy.`);

    return company;
  };

  const handleCloseModal = () => {
    setSelectedVacancy(null);
  };

  const handleOpenCreateModal = () => {
    setCreateError('');
    setIsCreateModalOpen(true);
  };

  return (
    <div className={styles['vacancies-page']}>
      <Header
        title="Vacancies"
        subtitle="Manage and track your job opportunities."
        actionText="Add vacancy"
        onAction={handleOpenCreateModal}
      />

      <main className={styles['vacancies-page__main']}>
        <VacancyFilters
          search={search}
          onSearchChange={handleSearchChange}
          status={statusFilter}
          onStatusChange={handleStatusChange}
          sort={sort}
          onSortChange={handleSortChange}
          view={view}
          onViewChange={handleViewChange}
        />

        {isBoard ? (
          <VacancyBoard
            vacancies={vacancies}
            onEditVacancy={handleSelectVacancy}
            onDeleteVacancy={(vacancy) => void handleDeleteVacancy(vacancy)}
            onStatusChange={(vacancy, status) => void handleMoveVacancy(vacancy, status)}
          />
        ) : (
          <VacancyTable
            vacancies={vacancies}
            onEditVacancy={handleSelectVacancy}
            onDeleteVacancy={(vacancy) => void handleDeleteVacancy(vacancy)}
          />
        )}
      </main>

      {!isBoard && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}

      {isCreateModalOpen && (
        <Modal
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Vacancy"
          description="Add a job you applied to or plan to apply to."
        >
          <VacancyForm
            companies={companies}
            onSubmit={handleCreateVacancy}
            onCancel={() => setIsCreateModalOpen(false)}
            onCreateItem={handleCreateCompany}
            error={createError}
          />
        </Modal>
      )}

      {selectedVacancy && (
        <Modal
          onClose={handleCloseModal}
          title="Edit Vacancy"
          description="Update details or move it to another stage."
        >
          <VacancyForm
            initialValues={{
              title: selectedVacancy.title,
              description: selectedVacancy.description ?? '',
              url: selectedVacancy.url ?? '',
              salary: selectedVacancy.salary ?? '',
              companyId: selectedVacancy.companyId,
              appliedAt: selectedVacancy.appliedAt ? selectedVacancy.appliedAt.split('T')[0] : '',
              status: selectedVacancy.status,
            }}
            companies={companies}
            onSubmit={handleUpdateVacancy}
            onCancel={handleCloseModal}
            onCreateItem={handleCreateCompany}
          />
        </Modal>
      )}
    </div>
  );
}

export default VacanciesPage;
