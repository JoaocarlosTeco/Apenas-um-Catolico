import { Component, ErrorInfo, ReactNode } from 'react';
import styled from 'styled-components';
import { BaseComponentProps } from '../types';

interface ErrorBoundaryProps extends BaseComponentProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  resetKeys?: Array<string | number>;
  resetOnPropsChange?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  eventId: string | null;
}

// A tela de erro segue a página "não encontrada": título, filete dourado, uma frase e as saídas
const ErrorContainer = styled.div`
  max-width: 560px;
  margin: 0 auto;
  padding: 104px 16px 72px;
  text-align: center;

  @media (min-width: 768px) {
    padding: 128px 16px 96px;
  }
`;

const ErrorTitle = styled.h1`
  color: ${props => props.theme.colors.titleColor};
  font-size: clamp(2.2rem, 8vw, 3rem);
  line-height: 1.1;

  &::after {
    content: '';
    display: block;
    width: 44px;
    height: 1px;
    margin: 22px auto 0;
    background: ${props => props.theme.colors.gold};
  }
`;

const ErrorMessage = styled.p`
  margin: 22px 0 32px;
  font-size: 1.15rem;
  font-style: italic;
  line-height: 1.65;
  color: ${props => props.theme.colors.textSecondary};
`;

const ErrorActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 14px 26px;
`;

const ErrorButton = styled.button<{ variant?: 'primary' | 'secondary' }>`
  min-height: 46px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color var(--tempo) var(--curva), text-decoration-color var(--tempo) var(--curva);

  ${props => props.variant === 'primary' ? `
    padding: 0 22px;
    border-radius: 3px;
    border: 1px solid ${props.theme.colors.primary};
    background: ${props.theme.colors.primary};
    color: ${props.theme.colors.white};

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        background: color-mix(in srgb, ${props.theme.colors.primary} 85%, black);
      }
    }
  ` : `
    padding: 0 4px;
    border: 0;
    background: none;
    color: ${props.theme.colors.accent};
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 4px;
    text-decoration-color: ${props.theme.colors.borderColor};

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        text-decoration-color: currentColor;
      }
    }
  `}
`;

const ErrorDetails = styled.details`
  margin-top: 2rem;
  text-align: left;
  max-width: 100%;
  
  summary {
    color: ${props => props.theme.colors.textSecondary};
    cursor: pointer;
    font-size: 0.9rem;
    margin-bottom: 1rem;
    
    @media (hover: hover) and (pointer: fine) {
      &:hover {
        color: ${props => props.theme.colors.primary};
      }
    }
  }
`;

const ErrorCode = styled.pre`
  background: ${props => props.theme.colors.background};
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius?.sm || '6px'};
  overflow-x: auto;
  font-size: 0.8rem;
  color: ${props => props.theme.colors.textSecondary};
  border: 1px solid ${props => props.theme.colors.error};
  
  @media (max-width: ${props => props.theme.breakpoints.mobile}) {
    font-size: 0.75rem;
    padding: 0.75rem;
  }
`;

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private resetTimeoutId: number | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      eventId: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const eventId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.setState({
      error,
      errorInfo,
      eventId
    });

    // Log do erro
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Callback customizado
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Enviar para serviço de monitoramento (se configurado)
          if (process.env.NODE_ENV === 'production') {
        // Aqui você pode integrar com Sentry, LogRocket, etc.
      } else if (process.env.NODE_ENV === 'development') {
        console.log('Error ID:', eventId);
      }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps, prevState: ErrorBoundaryState): void {
    const { resetKeys, resetOnPropsChange } = this.props;
    const { hasError } = this.state;
    
    if (hasError && !prevState.hasError) {
      // Reset automático após um tempo
      this.resetTimeoutId = window.setTimeout(() => {
        this.handleReset();
      }, 30000); // 30 segundos
    }
    
    if (hasError && resetOnPropsChange && prevProps.children !== this.props.children) {
      this.handleReset();
    }
    
    if (hasError && resetKeys && prevProps.resetKeys) {
      const hasResetKeyChanged = resetKeys.some((key, idx) => 
        prevProps.resetKeys![idx] !== key
      );
      
      if (hasResetKeyChanged) {
        this.handleReset();
      }
    }
  }

  componentWillUnmount(): void {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
  }

  handleReset = (): void => {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
      this.resetTimeoutId = null;
    }
    
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      eventId: null
    });
  };

  handleReload = (): void => {
    window.location.reload();
  };

  handleGoHome = (): void => {
    window.location.href = `${process.env.PUBLIC_URL || ''}/`;
  };

  render(): ReactNode {
    const { hasError, error, errorInfo, eventId } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      // Fallback customizado
      if (fallback) {
        return fallback;
      }

      return (
        <ErrorContainer role="alert">
          <ErrorTitle>Algo deu errado</ErrorTitle>

          <ErrorMessage>
            Esta página teve um erro e não pôde ser mostrada. Tente de novo; se
            continuar, recarregue ou volte para o início.
          </ErrorMessage>

          <ErrorActions>
            <ErrorButton variant="primary" onClick={this.handleReset}>
              Tentar de novo
            </ErrorButton>

            <ErrorButton variant="secondary" onClick={this.handleReload}>
              Recarregar a página
            </ErrorButton>

            <ErrorButton variant="secondary" onClick={this.handleGoHome}>
              Ir para o início
            </ErrorButton>
          </ErrorActions>

          {process.env.NODE_ENV === 'development' && error && (
            <ErrorDetails>
              <summary>Detalhes do erro (desenvolvimento)</summary>
              <ErrorCode>
                {error.toString()}
                {errorInfo?.componentStack}
              </ErrorCode>
              {eventId && <p>Event ID: {eventId}</p>}
            </ErrorDetails>
          )}
        </ErrorContainer>
      );
    }

    return children;
  }
}

export default ErrorBoundary; 