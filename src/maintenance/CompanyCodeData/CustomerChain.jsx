import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const CustomerChain = () => {
  const config = {
    tableName: 'CustomerChain',
    title: 'Customer Chain',
    singularTitle: '',
    codePrefix: 'CCHAIN',
    codeField: 'CustomerChainCode',
    nameField: 'CustomerChain',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default CustomerChain;