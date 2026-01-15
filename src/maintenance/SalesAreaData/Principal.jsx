import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const Principal = () => {
  const config = {
    tableName: 'Principal',
    title: 'Principal',
    singularTitle: 'Principal',
    codePrefix: 'Principal',
    codeField: 'PrincipalCode',
    nameField: 'Principal',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default Principal;