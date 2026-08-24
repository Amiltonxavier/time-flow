
import  * as AppDialog from '@/shared/components/app-dialog';
import { useLogout } from '@/routes/_auth/login/-queries/mutations'
import { toast } from 'sonner'
import { useNavigate } from '@tanstack/react-router'

import { AlertTriangle } from "lucide-react";
import { Button } from './button';

type ExitDialogProps = {
  onClose: () => void;
  open: boolean;
};

export function ExitDialog({ onClose, open }: ExitDialogProps) {

      const navigate = useNavigate()
        const {isPending, mutateAsync} = useLogout()
    
        const handleLogout = async (allDevices: boolean) => {
            await mutateAsync({ allDevices })
            toast.success('Sessão terminada.')
            navigate({ to: '/login', search: {} })
        }
  return (
    <AppDialog.Root open={open} onOpenChange={onClose}>
      <AppDialog.Popup>
        <AppDialog.Container>
          <AppDialog.Header
            title="Confirmar término da sessão"
            subtitle="Tem a certeza de que deseja sair da aplicação? Todas as alterações não guardadas serão perdidas."
            onClose={onClose}
          />
          <AppDialog.Body>
            <div className="flex items-start gap-3 rounded-lg border border-red-100 bg-red-50 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
              <div className="space-y-2">
                <p className="text-sm text-zinc-700">
                  Esta ação irá encerrar imediatamente a sua sessão atual. Para
                  voltar a utilizar a aplicação, terá de iniciar sessão
                  novamente com as suas credenciais.
                </p>
                <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-500">
                  <li>Qualquer trabalho não guardado será perdido de forma permanente.</li>
                  <li>Esta operação não pode ser anulada após a confirmação.</li>
                </ul>
              </div>
            </div>
          </AppDialog.Body>
          <AppDialog.Footer>
            <Button variant="outline" size="md" onClick={() => onClose()}>
              Não, Permanecer
            </Button>
            <Button
              variant="destructive"
              size="md"
              onClick={() => handleLogout(true)}
              loading={isPending}
            >
              Sim, Terminar Sessão
            </Button>
          </AppDialog.Footer>
        </AppDialog.Container>
      </AppDialog.Popup>
    </AppDialog.Root>
  );
}