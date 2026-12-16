import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { UsuarioRol } from '../../usuario-rol/entities/usuario-rol.entity';

@Entity('rol')
export class Rol {
  @PrimaryGeneratedColumn('uuid')
  id_rol: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  nombre: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion?: string;

  @Column({ type: 'boolean', default: true })
  estado: boolean;

  @OneToMany(() => UsuarioRol, (usuarioRol) => usuarioRol.rol)
  usuarioRoles?: UsuarioRol[];
}
