import { STRINGS } from '../constants/strings';

const titlePattern = /^[A-Za-z0-9][A-Za-z0-9 .,'-]*$/;
const descriptionPattern = /^[A-Za-z0-9\s.,@'":;!?()\-_/&#+%*$[\]{}|\\]+$/;

export const validateTitle = (title) => {
  const trimmedTitle = (title ?? '').trim();

  if (!trimmedTitle) {
    return STRINGS.validation.titleRequired;
  }

  if (trimmedTitle.length < 3) {
    return STRINGS.validation.titleMinLength;
  }

  if (trimmedTitle.length > STRINGS.limits.taskTitleMaxLength) {
    return STRINGS.validation.titleMaxLength;
  }

  if (!titlePattern.test(trimmedTitle)) {
    return STRINGS.validation.titleInvalidChars;
  }

  return '';
};

export const validateDescription = (description) => {
  const trimmedDescription = (description ?? '').trim();

  if (!trimmedDescription) {
    return STRINGS.validation.descriptionRequired;
  }

  if (trimmedDescription.length < 3) {
    return STRINGS.validation.descriptionMinLength;
  }

  if (trimmedDescription.length > STRINGS.limits.taskDescriptionMaxLength) {
    return STRINGS.validation.descriptionMaxLength;
  }

  if (!descriptionPattern.test(trimmedDescription)) {
    return STRINGS.validation.descriptionInvalidChars;
  }

  return '';
};

export const validateTaskInput = ({ title, description }) => {
  const errors = {
    title: validateTitle(title),
    description: validateDescription(description),
  };

  return {
    isValid: !errors.title && !errors.description,
    errors,
  };
};
