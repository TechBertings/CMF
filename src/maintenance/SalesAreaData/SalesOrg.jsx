import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const SalesOrg = () => {
  const config = {
    tableName: 'SalesOrg',
    title: 'SalesOrg',
    singularTitle: 'SalesOrg',
    codePrefix: 'SalesOrg',
    codeField: 'SalesOrgCode',
    nameField: 'SalesOrg',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default SalesOrg;