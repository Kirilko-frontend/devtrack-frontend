import { useState } from 'react';

import type { Company } from '@/types/company';
import type { VacancyFormValues } from '@/types/vacancy';

import { ActionButtons, FormField, Input, Select, Textarea } from '@/shared/ui';
import { vacancyStatusOptions } from '@/shared/constants/vacancies';
import { vacancySchema } from '@/shared/validation/vacancy';

import styles from './styles.module.scss';

interface IProps {
  companies: Company[];
  initialValues?: VacancyFormValues;
  onSubmit: (values: VacancyFormValues) => void | Promise<void>;
  onCancel: () => void;
  onCreateItem?: (name: string) => Promise<Company>;
  error?: string;
}

type VacancyFormField = keyof VacancyFormValues;

const defaultValues: VacancyFormValues = {
  title: '',
  description: '',
  url: '',
  salary: '',
  companyId: null,
  status: 'APPLIED',
  appliedAt: new Date().toISOString().split('T')[0],
};

function VacancyForm({
  companies,
  initialValues,
  onSubmit,
  onCancel,
  onCreateItem,
  error,
}: IProps) {
  const [values, setValues] = useState<VacancyFormValues>(initialValues ?? defaultValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<VacancyFormField, string>>>({});

  const companyOptions = companies.map((company) => ({
    value: String(company.id),
    label: company.name,
  }));

  const statusOptions = vacancyStatusOptions.filter((option) => option.value !== 'ALL');
  const isEditing = initialValues !== undefined;
  const hasRequiredFields = values.title.trim().length >= 2 && (values.companyId ?? 0) > 0;
  const hasChanges =
    !isEditing ||
    values.title.trim() !== initialValues.title.trim() ||
    values.description.trim() !== initialValues.description.trim() ||
    values.url.trim() !== initialValues.url.trim() ||
    values.salary.trim() !== initialValues.salary.trim() ||
    values.companyId !== initialValues.companyId ||
    values.status !== initialValues.status ||
    values.appliedAt !== initialValues.appliedAt;

  const handleChange = <K extends keyof VacancyFormValues>(
    field: K,
    value: VacancyFormValues[K]
  ) => {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  };

  const isSubmitDisabled = !hasRequiredFields || !hasChanges;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const result = vacancySchema.safeParse(values);

    if (!result.success) {
      const formErrors: Partial<Record<VacancyFormField, string>> = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as VacancyFormField;

        formErrors[field] = issue.message;
      });

      setErrors(formErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit(result.data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateCompany = async (name: string) => {
    if (!onCreateItem) {
      return;
    }

    const company = await onCreateItem(name);

    handleChange('companyId', company.id);
  };

  return (
    <form className={styles['vacancy-form']} onSubmit={handleSubmit} noValidate>
      <FormField
        className={styles['vacancy-form__wide']}
        label="Title"
        htmlFor="vacancy-title"
        error={errors.title}
        isRequired
      >
        <Input
          id="vacancy-title"
          value={values.title}
          onChange={(event) => handleChange('title', event.target.value)}
          placeholder="Frontend Developer"
          aria-invalid={Boolean(errors.title) || undefined}
        />
      </FormField>

      <FormField label="Company" htmlFor="vacancy-company" error={errors.companyId} isRequired>
        <Select
          id="vacancy-company"
          value={values.companyId !== null ? String(values.companyId) : ''}
          options={companyOptions}
          onChange={(value) => {
            handleChange('companyId', Number(value));
          }}
          placeholder="Select company"
          isFullWidth
          isInvalid={Boolean(errors.companyId)}
          action={{
            label: 'Add company',
            onClick: handleCreateCompany,
          }}
        />
      </FormField>

      <FormField label="Status" htmlFor="vacancy-status" error={errors.status}>
        <Select
          id="vacancy-status"
          value={values.status}
          options={statusOptions}
          onChange={(value) => handleChange('status', value)}
          placeholder="Select status"
          isFullWidth
          isInvalid={Boolean(errors.status)}
        />
      </FormField>

      <FormField label="Salary" htmlFor="vacancy-salary" error={errors.salary}>
        <Input
          id="vacancy-salary"
          value={values.salary}
          onChange={(event) => handleChange('salary', event.target.value)}
          placeholder="2000-3000 USD"
          aria-invalid={Boolean(errors.salary) || undefined}
        />
      </FormField>

      <FormField label="Application date" htmlFor="vacancy-applied-at" error={errors.appliedAt}>
        <Input
          id="vacancy-applied-at"
          type="date"
          value={values.appliedAt ?? ''}
          onChange={(event) => handleChange('appliedAt', event.target.value)}
          aria-invalid={Boolean(errors.appliedAt) || undefined}
        />
      </FormField>

      <FormField
        className={styles['vacancy-form__wide']}
        label="Vacancy URL"
        htmlFor="vacancy-url"
        error={errors.url}
      >
        <Input
          id="vacancy-url"
          type="url"
          value={values.url}
          onChange={(event) => handleChange('url', event.target.value)}
          placeholder="https://linkedin.com/jobs/123"
          aria-invalid={Boolean(errors.url) || undefined}
        />
      </FormField>

      <FormField
        className={styles['vacancy-form__wide']}
        label="Description"
        htmlFor="vacancy-description"
        error={errors.description}
      >
        <Textarea
          id="vacancy-description"
          value={values.description}
          onChange={(event) => handleChange('description', event.target.value)}
          placeholder="Stack, team, interview process..."
          isInvalid={Boolean(errors.description)}
        />
      </FormField>

      {error && (
        <p className={`${styles['vacancy-form__error']} ${styles['vacancy-form__wide']}`} role="alert">
          {error}
        </p>
      )}

      <div className={styles['vacancy-form__wide']}>
        <ActionButtons
          onCancel={onCancel}
          isSubmitting={isSubmitting}
          isSubmitDisabled={isSubmitDisabled}
          submitText={isEditing ? 'Save Changes' : 'Create Vacancy'}
          submittingText={isEditing ? 'Saving Changes...' : 'Creating Vacancy...'}
        />
      </div>
    </form>
  );
}

export default VacancyForm;
