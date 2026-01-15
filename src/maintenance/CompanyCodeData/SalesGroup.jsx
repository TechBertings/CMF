import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const SalesGroup = () => {
  const config = {
    tableName: 'SalesGroup',
    title: 'Sales Group',
    singularTitle: '',
    codePrefix: 'SG',
    codeField: 'SalesGroupCode',
    nameField: 'SalesGroup',
    placeholder: 'e.g., GMA, NL, SL '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default SalesGroup;