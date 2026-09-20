import styles from '../styles/QuickMessages.module.css';

export default function LoadingState() {
  return (
    <div className={styles.loading}>
      <div className={styles.loadingSpinner}></div>
      <span>Carregando mensagens rápidas…</span>
    </div>
  );
}
