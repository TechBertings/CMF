import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const CustomerClass = () => {
  const config = {
    tableName: 'CustomerClass',
    title: 'Customer Class',
    singularTitle: '',
    codePrefix: 'CCLASS',
    codeField: 'CustomerClassCode',
    nameField: 'CustomerClass',
    placeholder: 'e.g., Megasoft'
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default CustomerClass;