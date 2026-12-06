import { useEffect, useState } from 'react';

import type { Company, CreateCompanyData, UpdateCompanyData } from '@/types/company';
import { companiesService } from '@/services';

import { Input, Modal, Skeleton } from '@/shared/ui';
import { notify, subscribeToCreate, subscribeToSearch } from '@/shared/utils';
import { Header } from '@/widgets';
import { CompaniesList, CompanyCreateForm, CompanyEdit } from './components';

import styles from './styles.module.scss';

function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchValue, setSearchValue] = useState('');

  // The command palette can open this page with a search already applied.
  useEffect(() => subscribeToSearch('company', setSearchValue), []);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createError, setCreateError] = useState('');

  // "+ New" in the top bar and the command palette can open this modal from anywhere.
  useEffect(
    () =>
      subscribeToCreate('company', () => {
        setCreateError('');
        setIsCreateModalOpen(true);
      }),
    []
  );

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const data = await companiesService.getCompanies();
        setCompanies(data);
      } catch (error) {
        console.error('Error fetching companies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCompanies();
  }, []);

  const handleSelectCompany = (company: Company) => {
    setSelectedCompany(company);
  };

  const handleUpdateCompany = async (data: UpdateCompanyData) => {
    if (!selectedCompany) {
      return;
    }

    try {
      const updatedCompany = await companiesService.updateCompany(selectedCompany.id, data);

      setCompanies((current) =>
        current.map((company) => (company.id === updatedCompany.id ? updatedCompany : company))
      );

      setSelectedCompany(null);
      notify.updated('Company updated', 'Your company details have been saved.');
    } catch (error) {
      console.error('Error updating company:', error);
      notify.error('Could not update company', 'Please try again.');
    }
  };

  const handleCreateCompany = async (data: CreateCompanyData) => {
    setCreateError('');

    try {
      const createdCompany = await companiesService.createCompany(data);
      setCompanies((current) => [createdCompany, ...current]);
      setSearchValue('');
      setIsCreateModalOpen(false);
      notify.created('Company created', `${createdCompany.name} was added to your companies.`);
    } catch (error) {
      console.error('Error creating company:', error);
      setCreateError('Could not create the company. Please try again.');
      notify.error('Could not create company', 'Please check the form and try again.');
    }
  };

  const handleDeleteCompany = async (companyId: number) => {
    try {
      await companiesService.deleteCompany(companyId);
      setCompanies((current) => current.filter((company) => company.id !== companyId));
      notify.deleted('Company deleted', 'The company was removed from your list.');
    } catch (error) {
      console.error('Error deleting company:', error);
      notify.error('Could not delete company', 'Please try again.');
    }
  };

  return (
    <div className={styles['companies-page']}>
      <Header
        title="Your Companies"
        subtitle="Manage the companies you work with."
        actionText="Add Company"
        onAction={() => {
          setCreateError('');
          setIsCreateModalOpen(true);
        }}
      />
      <Input
        className={styles['companies-page__search-input']}
        placeholder="Search companies..."
        type="search"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
      />
      {isLoading ? (
        <div
          className={styles['companies-page__skeleton']}
          role="status"
          aria-label="Loading companies"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} height="8rem" radius="var(--radius-lg)" />
          ))}
        </div>
      ) : (
        <CompaniesList
          companies={filteredCompanies}
          onSelectCompany={handleSelectCompany}
          onDeleteCompany={handleDeleteCompany}
        />
      )}
      {isCreateModalOpen && (
        <Modal
          title="Create Company"
          description="Companies group your vacancies and interviews."
          size="sm"
          onClose={() => setIsCreateModalOpen(false)}
        >
          <CompanyCreateForm
            error={createError}
            onCancel={() => setIsCreateModalOpen(false)}
            onSubmit={handleCreateCompany}
          />
        </Modal>
      )}
      {selectedCompany && (
        <Modal title="Edit Company" size="sm" onClose={() => setSelectedCompany(null)}>
          <CompanyEdit
            company={selectedCompany}
            onSubmit={handleUpdateCompany}
            onCancel={() => setSelectedCompany(null)}
          />
        </Modal>
      )}
    </div>
  );
}

export default CompaniesPage;
