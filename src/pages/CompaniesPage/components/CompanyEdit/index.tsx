import { useState, type FormEvent } from 'react';

import type { Company, UpdateCompanyData } from '@/types/company';
import { ActionButtons, FormField, Input } from '@/shared/ui';

import styles from './styles.module.scss';

interface IProps {
  company: Company;
  onSubmit: (data: UpdateCompanyData) => Promise<void>;
  onCancel: () => void;
}

function CompanyEdit({ company, onSubmit, onCancel }: IProps) {
  const [name, setName] = useState(company.name);
  const [website, setWebsite] = useState(company.website ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedName = name.trim();
  const normalizedWebsite = website.trim();

  const hasChanges =
    normalizedName !== company.name || normalizedWebsite !== (company.website ?? '');

  const isSubmitDisabled = !normalizedName || !hasChanges || isSubmitting;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitDisabled) {
      return;
    }

    try {
      setIsSubmitting(true);

      await onSubmit({
        name: normalizedName,
        website: normalizedWebsite || null,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles['company-edit']} onSubmit={handleSubmit} noValidate>
      <FormField label="Company name" htmlFor="company-edit-name" isRequired>
        <Input
          id="company-edit-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Acme Inc."
          disabled={isSubmitting}
        />
      </FormField>

      <FormField label="Website" htmlFor="company-edit-website" hint="Leave empty to remove it.">
        <Input
          id="company-edit-website"
          type="url"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          placeholder="https://example.com"
          disabled={isSubmitting}
        />
      </FormField>

      <ActionButtons
        onCancel={onCancel}
        isSubmitDisabled={isSubmitDisabled}
        isSubmitting={isSubmitting}
        submitText="Save Changes"
        submittingText="Saving Changes..."
      />
    </form>
  );
}

export default CompanyEdit;
