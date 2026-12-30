import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react'
import { CertificateDialog } from '../certificate-dialog';
import { EditPaymentDialog } from '../edit-payment-dialog';
import type { Enrollment } from '../../entities/enrollment.entity';
import { Button } from '#/shared/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '#/shared/components/ui/dropdown-menu';
import { useDownloadCertificate } from '../../hooks/use-download-certificate';

interface Props {
    enrollment: Enrollment;
}

export const EnrollmentDropdownAcitons = ({ enrollment }: Props) => {

    const [isEditingPayment, setIsEditingPayment] = useState(false);
    const [isCertificateOpen, setIsCertificateOpen] = useState(false);
    const { handleDownloadCertificate, isPending: isDownloading } = useDownloadCertificate(enrollment);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 p-0" aria-label="Acciones de la inscripción">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    <DropdownMenuItem onSelect={() => setIsEditingPayment(true)}>
                        Editar pago
                    </DropdownMenuItem>

                    {
                        enrollment.certificate ? (
                            <>
                                <DropdownMenuItem asChild>
                                    <a href={`https://www.innova-code.dev/estudiantes/certificates/${enrollment.certificate.id}`} target="_blank" rel="noopener noreferrer">
                                        Ver certificado
                                    </a>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleDownloadCertificate} disabled={isDownloading}>
                                    Descargar certificado
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => setIsCertificateOpen(true)}>
                                    Editar certificado
                                </DropdownMenuItem>
                            </>
                        ) : (
                            <DropdownMenuItem onSelect={() => setIsCertificateOpen(true)}>
                                Generar certificado
                            </DropdownMenuItem>
                        )
                    }

                </DropdownMenuContent>
            </DropdownMenu>

            {isCertificateOpen && <CertificateDialog enrollment={enrollment} onClose={() => setIsCertificateOpen(false)} />}
            {isEditingPayment && <EditPaymentDialog enrollment={enrollment} onClose={() => setIsEditingPayment(false)} />}
        </>
    )
}
