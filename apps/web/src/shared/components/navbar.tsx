import { Menu } from "lucide-react";
import { Button } from "./button";
import { UserWidget } from "./user-widget";

interface Props {
    openMobile: VoidFunction
}

export function Navbar({ openMobile }: Props) {

    return (
        <header className="top-banner">
            <div className="flex min-w-0 items-center gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    aria-label="Abrir menu de navegação"
                    onClick={openMobile}
                >
                    <Menu className="size-5" aria-hidden />
                </Button>
            </div>
            <div className="ml-auto flex items-center gap-3">
                <UserWidget />
            </div>
        </header>
    )
}
