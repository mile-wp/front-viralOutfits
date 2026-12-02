import { useRequest } from '../../hooks/useRequest';
import { getUsuarioActual } from '../../services/usuarioService';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
  const { data: usuario, cargando } = useRequest(getUsuarioActual);

  if (cargando) {
    return <p className="container">Verificando sesión...</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
