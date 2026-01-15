import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const SalesRep = () => {
  const config = {
    tableName: 'SalesRep',
    title: 'SalesRep',
    singularTitle: '',
    codePrefix: 'SREP',
    codeField: 'SalesRepCode',
    nameField: 'SalesRep',
    placeholder: 'e.g., SalesRep '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default SalesRep;