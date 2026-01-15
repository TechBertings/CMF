import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const SalesOffice = () => {
  const config = {
    tableName: 'SalesOffice',
    title: 'Sales Office',
    singularTitle: '',
    codePrefix: 'SO',
    codeField: 'SalesOfficeCode',
    nameField: 'SalesOffice',
    placeholder: 'e.g., SALES '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default SalesOffice;