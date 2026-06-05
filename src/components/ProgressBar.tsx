import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/useTheme';

const PROGRESS_MAX_PERCENT = 100;

type Props = {
  /** 0..1, already capped. */
  progress: number;
  /** What a screen reader says, for example "1,500 of 2,000 ml". */
  label: string;
};

/** A horizontal progress bar announced as one element. Never relies on color alone: callers show the numbers too. */
export function ProgressBar({ progress, label }: Props): React.JSX.Element {
  const theme = useTheme();
  const percent = Math.round(progress * PROGRESS_MAX_PERCENT);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: PROGRESS_MAX_PERCENT, now: percent }}
      style={[styles.track, { backgroundColor: theme.track }]}>
      <View style={[styles.fill, { backgroundColor: theme.accent, width: `${percent}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 12, borderRadius: 6, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6 },
});
