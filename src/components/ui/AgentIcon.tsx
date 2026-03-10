import React from 'react';
import { ICON_REGISTRY } from './IconRegistry';

interface AgentIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  className?: string;
}

export const AgentIcon = ({ name, className, ...props }: AgentIconProps) => {
  const Icon = ICON_REGISTRY[name] || ICON_REGISTRY.HelpCircle;
  return <Icon className={className} {...props} />;
};

