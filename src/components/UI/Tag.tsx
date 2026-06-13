import React from 'react';
import { clsx } from 'clsx';
import { InterfaceStatus, ChangeStatus } from '../../types';

interface TagProps {
  children: React.ReactNode;
  color?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  className?: string;
}

export const Tag: React.FC<TagProps> = ({
  children,
  color = 'default',
  size = 'sm',
  className,
}) => {
  const colorStyles = {
    default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    error: 'bg-error/10 text-error',
    info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full',
        colorStyles[color],
        sizeStyles[size],
        className
      )}
    >
      {children}
    </span>
  );
};

export const InterfaceStatusTag: React.FC<{ status: InterfaceStatus }> = ({ status }) => {
  const statusConfig = {
    draft: { label: '草稿', color: 'default' as const },
    pending_review: { label: '待评审', color: 'warning' as const },
    published: { label: '已发布', color: 'success' as const },
    deprecated: { label: '已废弃', color: 'error' as const },
  };

  const config = statusConfig[status];
  return <Tag color={config.color}>{config.label}</Tag>;
};

export const ChangeStatusTag: React.FC<{ status: ChangeStatus }> = ({ status }) => {
  const statusConfig = {
    draft: { label: '待提交', color: 'default' as const },
    pending: { label: '待评审', color: 'warning' as const },
    approved: { label: '已通过', color: 'success' as const },
    rejected: { label: '已拒绝', color: 'error' as const },
    published: { label: '已发布', color: 'primary' as const },
  };

  const config = statusConfig[status];
  return <Tag color={config.color}>{config.label}</Tag>;
};

export const MethodTag: React.FC<{ method: string }> = ({ method }) => {
  const methodColors: Record<string, string> = {
    GET: 'text-green-600 bg-green-50 dark:bg-green-900/30',
    POST: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30',
    PUT: 'text-orange-600 bg-orange-50 dark:bg-orange-900/30',
    DELETE: 'text-red-600 bg-red-50 dark:bg-red-900/30',
    PATCH: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30',
  };

  return (
    <span
      className={clsx(
        'px-2 py-1 text-xs font-bold rounded uppercase',
        methodColors[method] || 'text-gray-600 bg-gray-50'
      )}
    >
      {method}
    </span>
  );
};
