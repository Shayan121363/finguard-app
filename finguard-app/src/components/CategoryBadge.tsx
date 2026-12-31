import {
  Briefcase,
  Car,
  CreditCard,
  Film,
  HeartPulse,
  Home,
  Laptop,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

const CATEGORY_META: Record<
  string,
  { icon: React.ComponentType<{ size?: number; color?: string }>; color: string }
> = {
  'Food & Dining': { icon: Utensils, color: '#F59E0B' },
  Shopping: { icon: ShoppingBag, color: '#EC4899' },
  Transport: { icon: Car, color: '#38BDF8' },
  'Bills & Utilities': { icon: Zap, color: '#8B5CF6' },
  Utilities: { icon: Zap, color: '#8B5CF6' },
  Entertainment: { icon: Film, color: '#F97316' },
  Healthcare: { icon: HeartPulse, color: '#EF4444' },
  Housing: { icon: Home, color: '#6366F1' },
  Salary: { icon: Briefcase, color: '#10B981' },
  Freelance: { icon: Laptop, color: '#06B6D4' },
  Investments: { icon: TrendingUp, color: '#22C55E' },
};

export function getCategoryColor(category: string): string {
  return CATEGORY_META[category]?.color || '#38BDF8';
}

export function CategoryBadge({
  category,
  size = 40,
}: {
  category: string;
  size?: number;
}) {
  const meta = CATEGORY_META[category] || { icon: CreditCard, color: '#38BDF8' };
  const Icon = meta.icon;

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.32),
          backgroundColor: `${meta.color}1E`,
          borderColor: `${meta.color}38`,
        },
      ]}
    >
      <Icon size={Math.round(size * 0.46)} color={meta.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
});
